-- Remove leftover id-based profile RLS policies.
-- Canonical user_id policies are left unchanged.

drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
