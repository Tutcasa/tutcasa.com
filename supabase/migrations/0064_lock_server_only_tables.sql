-- Supabase security advisor (rls_disabled_in_public, 2026-11-14): these three
-- tables were created without row-level security, so the public anon key
-- (shipped in the site's JavaScript) could READ them through the REST API.
-- All three are server-only: the app reaches them through DATABASE_URL as
-- the postgres role, which bypasses RLS. Enabling RLS with no policies plus
-- revoking the API roles closes them to anon/authenticated, as 0060 does
-- for admin_users. They were empty when this was applied (nothing leaked).

alter table public.booking_extras       enable row level security;
alter table public.pending_paypal       enable row level security;
alter table public.scheduled_broadcasts enable row level security;

revoke all on public.booking_extras       from anon, authenticated;
revoke all on public.pending_paypal       from anon, authenticated;
revoke all on public.scheduled_broadcasts from anon, authenticated;
