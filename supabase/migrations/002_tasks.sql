-- Migration: Create tasks table, enums, RLS, indexes, and triggers

-- Enums (create only if missing for compatibility)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_priority') THEN
    CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_status') THEN
    CREATE TYPE public.task_status AS ENUM ('active', 'completed');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_recurrence') THEN
    CREATE TYPE public.task_recurrence AS ENUM ('none', 'daily', 'weekly', 'monthly');
  END IF;
END$$;

-- Tasks table
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 255),
  description text,
  due_at timestamptz,
  priority public.task_priority not null default 'medium',
  status public.task_status not null default 'active',
  recurrence public.task_recurrence not null default 'none',
  series_id uuid,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Indexes for common queries will be created after ensuring columns exist

-- Ensure expected columns exist (idempotent for partial/previous migrations)
DO $$
BEGIN
  -- user_id column and FK
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='user_id'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN user_id uuid;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='user_id'
  ) THEN
    -- add FK constraint if missing
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tasks_user_id_fkey') THEN
      ALTER TABLE public.tasks
        ADD CONSTRAINT tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
  END IF;

  -- title column and check constraint
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='title'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN title text;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='title'
  ) THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tasks_title_check') THEN
      ALTER TABLE public.tasks ADD CONSTRAINT tasks_title_check CHECK (char_length(trim(title)) between 1 and 255);
    END IF;
    -- set not null after populating defaults if necessary
    UPDATE public.tasks SET title = '' WHERE title IS NULL;
    ALTER TABLE public.tasks ALTER COLUMN title SET NOT NULL;
  END IF;

  -- description
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='description'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN description text;
  END IF;

  -- due_at
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='due_at'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN due_at timestamptz;
  END IF;

  -- priority
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='priority'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN priority public.task_priority DEFAULT 'medium';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='priority') THEN
    UPDATE public.tasks SET priority = 'medium' WHERE priority IS NULL;
    ALTER TABLE public.tasks ALTER COLUMN priority SET NOT NULL;
    ALTER TABLE public.tasks ALTER COLUMN priority SET DEFAULT 'medium';
  END IF;

  -- status
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='status'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN status public.task_status DEFAULT 'active';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='status') THEN
    UPDATE public.tasks SET status = 'active' WHERE status IS NULL;
    ALTER TABLE public.tasks ALTER COLUMN status SET NOT NULL;
    ALTER TABLE public.tasks ALTER COLUMN status SET DEFAULT 'active';
  END IF;

  -- recurrence
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='recurrence'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN recurrence public.task_recurrence DEFAULT 'none';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='recurrence') THEN
    UPDATE public.tasks SET recurrence = 'none' WHERE recurrence IS NULL;
    ALTER TABLE public.tasks ALTER COLUMN recurrence SET NOT NULL;
    ALTER TABLE public.tasks ALTER COLUMN recurrence SET DEFAULT 'none';
  END IF;

  -- series_id
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='series_id'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN series_id uuid;
  END IF;

  -- completed_at
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='completed_at'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN completed_at timestamptz;
  END IF;

  -- created_at
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='created_at'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN created_at timestamptz DEFAULT timezone('utc', now());
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='created_at') THEN
    UPDATE public.tasks SET created_at = timezone('utc', now()) WHERE created_at IS NULL;
    ALTER TABLE public.tasks ALTER COLUMN created_at SET NOT NULL;
    ALTER TABLE public.tasks ALTER COLUMN created_at SET DEFAULT timezone('utc', now());
  END IF;

  -- updated_at
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='tasks' AND column_name='updated_at'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN updated_at timestamptz DEFAULT timezone('utc', now());
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tasks' AND column_name='updated_at') THEN
    UPDATE public.tasks SET updated_at = timezone('utc', now()) WHERE updated_at IS NULL;
    ALTER TABLE public.tasks ALTER COLUMN updated_at SET NOT NULL;
    ALTER TABLE public.tasks ALTER COLUMN updated_at SET DEFAULT timezone('utc', now());
  END IF;
END$$;
-- Indexes for common queries (create after ensuring columns exist)
create index if not exists idx_tasks_user_id on public.tasks (user_id);
create index if not exists idx_tasks_user_status on public.tasks (user_id, status);
create index if not exists idx_tasks_user_due_at on public.tasks (user_id, due_at);
create index if not exists idx_tasks_user_series on public.tasks (user_id, series_id);

-- Enable Row Level Security
alter table public.tasks enable row level security;

-- Policies: users can only operate on their own tasks
create policy "Users can select their own tasks"
  on public.tasks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on public.tasks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on public.tasks for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on public.tasks for delete
  to authenticated
  using (auth.uid() = user_id);

-- Trigger to keep `updated_at` fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();
