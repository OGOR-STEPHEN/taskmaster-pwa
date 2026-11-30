-- Taskmaster development baseline for a fresh Supabase project.
-- Apply once to a project with the standard Supabase auth schema.
-- This script intentionally fails rather than accepting existing app tables
-- or replacing an existing set_updated_at() function.

BEGIN;

-- Fail early if the project is not a clean target for this baseline.
DO $$
BEGIN
  IF to_regclass('public.profiles') IS NOT NULL
     OR to_regclass('public.tasks') IS NOT NULL THEN
    RAISE EXCEPTION 'Taskmaster baseline requires public.profiles and public.tasks to be absent.';
  END IF;

  IF to_regclass('auth.users') IS NULL
     OR to_regprocedure('auth.uid()') IS NULL
     OR NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    RAISE EXCEPTION 'Taskmaster baseline requires the standard Supabase auth schema, auth.uid(), and authenticated role.';
  END IF;

  IF to_regprocedure('public.set_updated_at()') IS NOT NULL THEN
    RAISE EXCEPTION 'Taskmaster baseline will not replace an existing public.set_updated_at() function.';
  END IF;
END
$$;

-- Enum types. Existing public types are accepted only when they are enums
-- with exactly the expected labels in the expected order.
DO $$
DECLARE
  type_kind "char";
  labels text[];
BEGIN
  SELECT t.typtype
  INTO type_kind
  FROM pg_type AS t
  JOIN pg_namespace AS n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typname = 'task_priority';

  IF type_kind IS NULL THEN
    CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high');
    type_kind := 'e';
  END IF;

  SELECT array_agg(e.enumlabel::text ORDER BY e.enumsortorder)
  INTO labels
  FROM pg_enum AS e
  JOIN pg_type AS t ON t.oid = e.enumtypid
  JOIN pg_namespace AS n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typname = 'task_priority';

  IF type_kind <> 'e' OR labels IS DISTINCT FROM ARRAY['low', 'medium', 'high']::text[] THEN
    RAISE EXCEPTION 'public.task_priority exists but is not the expected enum.';
  END IF;
END
$$;

DO $$
DECLARE
  type_kind "char";
  labels text[];
BEGIN
  SELECT t.typtype
  INTO type_kind
  FROM pg_type AS t
  JOIN pg_namespace AS n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typname = 'task_status';

  IF type_kind IS NULL THEN
    CREATE TYPE public.task_status AS ENUM ('active', 'completed');
    type_kind := 'e';
  END IF;

  SELECT array_agg(e.enumlabel::text ORDER BY e.enumsortorder)
  INTO labels
  FROM pg_enum AS e
  JOIN pg_type AS t ON t.oid = e.enumtypid
  JOIN pg_namespace AS n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typname = 'task_status';

  IF type_kind <> 'e' OR labels IS DISTINCT FROM ARRAY['active', 'completed']::text[] THEN
    RAISE EXCEPTION 'public.task_status exists but is not the expected enum.';
  END IF;
END
$$;

DO $$
DECLARE
  type_kind "char";
  labels text[];
BEGIN
  SELECT t.typtype
  INTO type_kind
  FROM pg_type AS t
  JOIN pg_namespace AS n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typname = 'task_recurrence';

  IF type_kind IS NULL THEN
    CREATE TYPE public.task_recurrence AS ENUM ('none', 'daily', 'weekly', 'monthly');
    type_kind := 'e';
  END IF;

  SELECT array_agg(e.enumlabel::text ORDER BY e.enumsortorder)
  INTO labels
  FROM pg_enum AS e
  JOIN pg_type AS t ON t.oid = e.enumtypid
  JOIN pg_namespace AS n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typname = 'task_recurrence';

  IF type_kind <> 'e' OR labels IS DISTINCT FROM ARRAY['none', 'daily', 'weekly', 'monthly']::text[] THEN
    RAISE EXCEPTION 'public.task_recurrence exists but is not the expected enum.';
  END IF;
END
$$;

-- Profiles table.
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL
    CONSTRAINT profiles_display_name_check
    CHECK (char_length(trim(display_name)) BETWEEN 1 AND 80),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Tasks table.
CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL
    CONSTRAINT tasks_title_check
    CHECK (char_length(trim(title)) BETWEEN 1 AND 255),
  description text,
  due_at timestamptz,
  priority public.task_priority NOT NULL DEFAULT 'medium',
  status public.task_status NOT NULL DEFAULT 'active',
  recurrence public.task_recurrence NOT NULL DEFAULT 'none',
  series_id uuid,
  recurrence_anchor_day smallint
    CONSTRAINT tasks_recurrence_anchor_day_check
    CHECK (recurrence_anchor_day IS NULL OR recurrence_anchor_day BETWEEN 1 AND 31),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes. The unique profile constraint supplies the sole user_id index
-- for profiles; task indexes serve ownership and common query patterns.
CREATE INDEX tasks_user_id_idx ON public.tasks (user_id);
CREATE INDEX idx_tasks_user_status ON public.tasks (user_id, status);
CREATE INDEX idx_tasks_user_due_at ON public.tasks (user_id, due_at);
CREATE INDEX idx_tasks_user_series ON public.tasks (user_id, series_id);
CREATE UNIQUE INDEX idx_tasks_unique_series_due_at
  ON public.tasks (series_id, due_at)
  WHERE series_id IS NOT NULL AND due_at IS NOT NULL;
CREATE INDEX idx_tasks_series_anchor
  ON public.tasks (series_id, recurrence_anchor_day)
  WHERE series_id IS NOT NULL AND recurrence_anchor_day IS NOT NULL;

-- Updated-at trigger function and per-table triggers.
CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER tasks_set_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Row-level security.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can select their own tasks"
  ON public.tasks FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tasks"
  ON public.tasks FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
  ON public.tasks FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
  ON public.tasks FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

COMMIT;

-- Verification queries: inspect columns, constraints, indexes, policies,
-- triggers, timestamp function, and enum labels after applying the baseline.
SELECT table_name, column_name, data_type, udt_name, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'tasks')
ORDER BY table_name, ordinal_position;

SELECT table_name, constraint_name, constraint_type, pg_get_constraintdef(constraint_oid) AS definition
FROM (
  SELECT c.conrelid::regclass::text AS table_name,
         c.conname AS constraint_name,
         CASE c.contype
           WHEN 'p' THEN 'PRIMARY KEY'
           WHEN 'f' THEN 'FOREIGN KEY'
           WHEN 'u' THEN 'UNIQUE'
           WHEN 'c' THEN 'CHECK'
           ELSE c.contype::text
         END AS constraint_type,
         c.oid AS constraint_oid
  FROM pg_constraint AS c
  WHERE c.conrelid IN ('public.profiles'::regclass, 'public.tasks'::regclass)
) AS constraints
ORDER BY table_name, constraint_name;

SELECT schemaname, tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'tasks')
ORDER BY tablename, indexname;

SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'tasks')
ORDER BY tablename, policyname;

SELECT n.nspname AS schema_name,
       c.relname AS table_name,
       t.tgname AS trigger_name,
       pg_get_triggerdef(t.oid) AS definition
FROM pg_trigger AS t
JOIN pg_class AS c ON c.oid = t.tgrelid
JOIN pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN ('profiles', 'tasks')
  AND NOT t.tgisinternal
ORDER BY c.relname, t.tgname;

SELECT n.nspname AS schema_name,
       p.proname AS function_name,
       pg_get_functiondef(p.oid) AS definition
FROM pg_proc AS p
JOIN pg_namespace AS n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'set_updated_at';

SELECT n.nspname AS schema_name,
       t.typname AS enum_name,
       array_agg(e.enumlabel::text ORDER BY e.enumsortorder) AS labels
FROM pg_type AS t
JOIN pg_namespace AS n ON n.oid = t.typnamespace
JOIN pg_enum AS e ON e.enumtypid = t.oid
WHERE n.nspname = 'public'
  AND t.typname IN ('task_priority', 'task_status', 'task_recurrence')
GROUP BY n.nspname, t.typname
ORDER BY t.typname;
