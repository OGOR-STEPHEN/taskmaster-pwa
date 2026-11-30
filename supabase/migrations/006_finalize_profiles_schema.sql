-- Finalize the canonical profiles ownership model without replacing the table.
-- Existing rows are mapped only when profiles.id matches auth.users.id.

update public.profiles as profile
set user_id = profile.id
where profile.user_id is null
  and exists (
    select 1
    from auth.users as auth_user
    where auth_user.id = profile.id
  );

DO $$
BEGIN
  IF EXISTS (select 1 from public.profiles where user_id is null) THEN
    RAISE EXCEPTION 'Profile migration stopped: one or more profiles could not be mapped to auth.users by id.';
  END IF;
END $$;

update public.profiles
set display_name = name
where display_name is null
  and name is not null
  and char_length(trim(name)) > 0;

DO $$
BEGIN
  IF EXISTS (
    select 1
    from public.profiles
    where display_name is null or char_length(trim(display_name)) = 0
  ) THEN
    RAISE EXCEPTION 'Profile migration stopped: one or more profiles have no valid display_name.';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    select user_id
    from public.profiles
    group by user_id
    having count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Profile migration stopped: duplicate profile user_id values exist.';
  END IF;
END $$;

alter table public.profiles
  alter column user_id set not null,
  alter column display_name set not null;

DO $$
BEGIN
  IF NOT EXISTS (
    select 1
    from pg_constraint as constraint_record
    join pg_attribute as local_column
      on local_column.attrelid = constraint_record.conrelid
     and local_column.attnum = constraint_record.conkey[1]
    join pg_attribute as referenced_column
      on referenced_column.attrelid = constraint_record.confrelid
     and referenced_column.attnum = constraint_record.confkey[1]
    where constraint_record.contype = 'f'
      and constraint_record.conrelid = 'public.profiles'::regclass
      and constraint_record.confrelid = 'auth.users'::regclass
      and constraint_record.conkey = array[local_column.attnum]::smallint[]
      and constraint_record.confkey = array[referenced_column.attnum]::smallint[]
      and local_column.attname = 'user_id'
      and referenced_column.attname = 'id'
  ) THEN
    alter table public.profiles
      add constraint profiles_user_id_fkey
      foreign key (user_id) references auth.users(id) on delete cascade;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    select 1
    from pg_index as index_record
    join pg_class as index_relation on index_relation.oid = index_record.indexrelid
    join pg_attribute as indexed_column
      on indexed_column.attrelid = index_record.indrelid
     and indexed_column.attnum = index_record.indkey[0]
    where index_record.indrelid = 'public.profiles'::regclass
      and index_record.indisunique
      and index_record.indnatts = 1
      and index_record.indnkeyatts = 1
      and index_record.indpred is null
      and index_record.indexprs is null
      and indexed_column.attname = 'user_id'
  ) THEN
    IF EXISTS (
      select 1
      from pg_class as existing_index
      join pg_index as existing_index_definition
        on existing_index_definition.indexrelid = existing_index.oid
      where existing_index.oid = to_regclass('public.profiles_user_id_key')
        and existing_index_definition.indrelid = 'public.profiles'::regclass
        and existing_index_definition.indpred is not null
    ) THEN
      drop index public.profiles_user_id_key;
    END IF;

    create unique index profiles_user_id_key
      on public.profiles (user_id);
  END IF;
END $$;

alter table public.profiles enable row level security;

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and (
        coalesce(qual, '') ~* E'auth\\.uid\\(\\)\\s*=\\s*id\\b'
        or coalesce(with_check, '') ~* E'auth\\.uid\\(\\)\\s*=\\s*id\\b'
      )
  LOOP
    execute format('drop policy if exists %I on public.profiles', policy_record.policyname);
  END LOOP;
END $$;

drop policy if exists "Users can select their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can select their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
