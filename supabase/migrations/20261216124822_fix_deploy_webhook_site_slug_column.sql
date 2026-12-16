/*
# Fix site-slug column reference in deploy webhook trigger

1. Purpose
- Bug fix for the previous migration (prachi_deploy_webhook_trigger): the
  content_sites table's slug column is named `slug`, not `site_slug`. The
  trigger function failed at runtime on any blog_posts write.
2. Changes
- Recreates prachi_hooks.notify_deploy() with the corrected column reference.
  Logic is otherwise identical (publish/unpublish transitions for the
  prachi-ful-fagar site fire the async webhook; failures are logged, never
  raised).
3. Security
- Unchanged: SECURITY DEFINER, empty search_path, API access revoked.
*/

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
    select cs.slug into v_site_slug
    from public.content_sites cs
    where cs.id = old.site_id;
    v_slug := old.slug;
    v_published_at := old.published_at;
  else
    select cs.slug into v_site_slug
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