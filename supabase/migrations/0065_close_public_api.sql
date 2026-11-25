-- The public (anon) key could read whole listings rows — private notes,
-- addresses, calendar tokens, owner emails — because 0010 granted SELECT on
-- every table and the "published listings are public" policy filters rows,
-- not columns. It could also call redeem_gift_card (unused by the app; a
-- negative amount would ADD balance). Nothing on the site needs the public
-- key for data any more: pages read as service_role or over DATABASE_URL.
-- DEPLOY THE CODE FIRST (listings repo on the service role), then apply.
-- Undo: grant select on public.listings, public.listing_rates,
--       public.listing_photos to anon; grant execute on function
--       public.from_cents(public.listings) to anon;
begin;

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

do $$
declare f regprocedure;
begin
  -- our own functions only (extensions and trigger functions are left alone)
  for f in
    select p.oid::regprocedure from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prorettype <> 'trigger'::regtype
       and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

-- new tables/functions start closed
alter default privileges in schema public revoke select  on tables    from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

commit;
