export function TaskProgress({ completed, total, percent }: { completed: number; total: number; percent: number }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Project progress</h3>
        <span className="text-sm text-slate-500">{completed} of {total} completed</span>
      </div>
      <div className="progress-track" role="progressbar" aria-label="Project completion"
        aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">{percent}% complete</p>
    </section>
  );
}
