-- Prevent duplicate occurrences within a recurring series.
create unique index if not exists idx_tasks_unique_series_due_at
  on public.tasks (series_id, due_at)
  where series_id is not null and due_at is not null;
