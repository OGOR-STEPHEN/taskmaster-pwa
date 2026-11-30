-- Preserve the original local day-of-month for monthly recurrence chains.
alter table public.tasks
  add column if not exists recurrence_anchor_day smallint;

alter table public.tasks
  drop constraint if exists tasks_recurrence_anchor_day_check;

alter table public.tasks
  add constraint tasks_recurrence_anchor_day_check
  check (recurrence_anchor_day is null or recurrence_anchor_day between 1 and 31);

create index if not exists idx_tasks_series_anchor
  on public.tasks (series_id, recurrence_anchor_day)
  where series_id is not null and recurrence_anchor_day is not null;
