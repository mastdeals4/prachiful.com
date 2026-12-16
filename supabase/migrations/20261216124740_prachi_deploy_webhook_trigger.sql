/*
# Prachi website auto-rebuild webhook (publish/unpublish trigger)

1. Purpose
- When an article for the Prachi Ful Fagar site is published or unpublished in
  the central blog CMS (blog_posts), the central database now fires an async
  secure webhook. The Prachi Ful Fagar website hosting platform receives that
  webhook and rebuilds/redeploys the static site so new articles appear without
  any manual republish step.

2. New schema and tables
- New PRIVATE schema `prachi_hooks` (all access revoked from `anon`,
  `authenticated` and `public`; reachable only by the table owner and
  service_role). It never appears in the Data API.
- `prachi_hooks.deploy_config` (singleton row):
  - `hook_url`: the deployment hook URL of the website's hosting platform
    (e.g. a Netlify build hook). Entered by the site owner; stored server-side.
  - `secret_header_value`: shared secret sent in the `x-webhook-secret`
    header so the receiving platform can verify the request is genuine.
  - `enabled`: master switch; when false (or when the row is absent) nothing
    is sent and the CMS works exactly as before.
- `prachi_hooks.delivery_log`: one row per webhook fired (operation, slug,
  action, async request id, error if any) for diagnostics.

3. New function
- `prachi_hooks.notify_deploy()` — SECURITY DEFINER trigger function on
  `blog_posts` (INSERT / UPDATE / DELETE). It:
  - exits immediately for rows belonging to other sites (House of Remedies);
  - detects publish (becomes published), unpublish (stops being published)
    and delete (counts as unpublish) transitions only — plain edits do not
    fire the hook;
  - POSTs a JSON payload `{ site, action, slug, published_at }` with the
    secret header via pg_net (async, never blocks the CMS write);
  - logs the attempt. Failures NEVER abort the CMS operation.

4. Security
- RLS enabled on both new tables; every grant revoked from `anon`,
  `authenticated` and `public`. The hook URL and secret are therefore not
  readable by any browser client or the Data API — only server-side roles.
- The trigger function is SECURITY DEFINER with an empty search_path and is
  not callable through the API (trigger-only function).

5. Important notes
- pg_net extension is enabled (async HTTP from the database).
- Nothing changes for the HOR App UI or workflows: authors publish exactly as
  before; the hook fires in the background.
- The website owner must paste their platform's build-hook URL and secret
  into `prachi_hooks.deploy_config` once (via SQL or the HOR App later).
  Until then the trigger stays dormant.
*/

create extension if not exists pg_net;

-- ── Private schema ──────────────────────────────────────────
create schema if not exists prachi_hooks;

revoke all on schema prachi_hooks from public, anon, authenticated;

-- ── Singleton config (hook URL + secret, owner-entered) ─────
create table if not exists prachi_hooks.deploy_config (
  id boolean primary key default true check (id),
  hook_url text not null,
  secret_header_value text not null,
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table prachi_hooks.deploy_config enable row level security;

revoke all on prachi_hooks.deploy_config
  from public, anon, authenticated;

-- ── Delivery log ────────────────────────────────────────────
create table if not exists prachi_hooks.delivery_log (
  id bigint generated always as identity primary key,
  triggered_at timestamptz not null default now(),
  operation text not null check (operation in ('publish','unpublish')),
  slug text,
  net_request_id bigint,
  error text
);

alter table prachi_hooks.delivery_log enable row level security;

revoke all on prachi_hooks.delivery_log
  from public, anon, authenticated;

-- ── Trigger function ────────────────────────────────────────
create or replace function prachi_hooks.notify_deploy()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_site_slug text;
  v_config prachi_hooks.deploy_config%rowtype;
  v_action text;
  v_slug text;
  v_published_at timestamptz;
  v_request_id bigint;
begin
  -- Resolve which site the affected article belongs to.
  if tg_op = 'DELETE' then
    select cs.site_slug into v_site_slug
    from public.content_sites cs
    where cs.id = old.site_id;
    v_slug := old.slug;
    v_published_at := old.published_at;
  else
    select cs.site_slug into v_site_slug
    from public.content_sites cs
    where cs.id = new.site_id;
    v_slug := new.slug;
    v_published_at := new.published_at;
  end if;

  -- Only Prachi Ful Fagar articles trigger this website's rebuild.
  if v_site_slug is distinct from 'prachi-ful-fagar' then
    return coalesce(new, old);
  end if;

  -- Decide publish / unpublish transitions only.
  if tg_op = 'INSERT' then
    if new.is_published then
      v_action := 'publish';
    end if;
  elsif tg_op = 'UPDATE' then
    if new.is_published and not old.is_published then
      v_action := 'publish';
    elsif not new.is_published and old.is_published then
      v_action := 'unpublish';
    end if;
  else  -- DELETE: article removed = unpublish
    v_action := 'unpublish';
  end if;

  -- Plain edits (no publish-state transition) never fire the hook.
  if v_action is null then
    return coalesce(new, old);
  end if;

  select * into v_config
  from prachi_hooks.deploy_config
  where id = true and enabled;

  if not found then
    -- No hook configured or disabled: dormant, nothing to do.
    return coalesce(new, old);
  end if;

  begin
    select net.http_post(
      url := v_config.hook_url,
      body := jsonb_build_object(
        'site', v_site_slug,
        'action', v_action,
        'slug', v_slug,
        'published_at', v_published_at,
        'event', 'prachi-blog-' || v_action
      ),
      headers := jsonb_build_object(
        'content-type', 'application/json',
        'x-webhook-secret', v_config.secret_header_value
      ),
      timeout_milliseconds := 5000
    ) into v_request_id;

    insert into prachi_hooks.delivery_log (operation, slug, net_request_id)
    values (v_action, v_slug, v_request_id);
  exception when others then
    -- A webhook failure must never break CMS operations.
    insert into prachi_hooks.delivery_log (operation, slug, error)
    values (v_action, v_slug, sqlerrm);
  end;

  return coalesce(new, old);
end;
$$;

revoke all on function prachi_hooks.notify_deploy()
  from public, anon, authenticated;

-- ── Triggers on blog_posts ──────────────────────────────────
drop trigger if exists prachi_deploy_notify_insert on public.blog_posts;
create trigger prachi_deploy_notify_insert
after insert on public.blog_posts
for each row execute function prachi_hooks.notify_deploy();

drop trigger if exists prachi_deploy_notify_update on public.blog_posts;
create trigger prachi_deploy_notify_update
after update on public.blog_posts
for each row execute function prachi_hooks.notify_deploy();

drop trigger if exists prachi_deploy_notify_delete on public.blog_posts;
create trigger prachi_deploy_notify_delete
after delete on public.blog_posts
for each row execute function prachi_hooks.notify_deploy();