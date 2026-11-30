export function TodayProgress({ totalToday, completedToday, remainingToday }) {
  const progress = totalToday > 0 ? Math.min(Math.max((completedToday / totalToday) * 100, 0), 100) : 0

  return (
    <section className="tm-card tm-progress-anchor p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">Left today</p>
          {totalToday > 0 ? (
            <>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {remainingToday} {remainingToday === 1 ? 'task' : 'tasks'} left today
              </p>
              <p className="mt-1 text-sm text-muted">{Math.round(progress)}% complete</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-xl font-semibold text-foreground">You&apos;re all caught up for today.</p>
              <p className="mt-1 text-sm text-muted">100% complete</p>
            </>
          )}
        </div>

        {totalToday > 0 && (
          <div className="min-w-0 w-full max-w-xs">
            <div className="mb-2 flex items-center justify-between text-sm text-muted">
              <span>Today</span>
              <span>{remainingToday} remaining</span>
            </div>
            <div className="tm-progress-track">
              <div className="tm-progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
