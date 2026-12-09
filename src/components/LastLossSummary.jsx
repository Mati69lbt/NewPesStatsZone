function LastLossSummary({ summary }) {
  if (!summary) return null

  if (!summary.hasLoss) {
    return (
      <div className="flex items-center gap-2 rounded-md border-l-2 border-emerald-500 bg-zinc-100/60 px-3 py-2 dark:bg-zinc-800/60">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Sin derrotas registradas
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1 rounded-md border-l-2 border-rose-500 bg-zinc-100/60 px-3 py-2 sm:flex-row sm:items-center sm:gap-2 dark:bg-zinc-800/60">
      <p className="text-[11px] tracking-wide text-zinc-400">
        <span className="font-semibold uppercase">Último partido perdido:</span> vs{' '}
        <span className="font-bold text-zinc-900 dark:text-zinc-100">{summary.rival}</span>{' '}
        <span className="font-bold text-rose-600 dark:text-rose-400">
          ({summary.golesClub}-{summary.golesRival})
        </span>
      </p>
      <span className="hidden text-zinc-400 dark:text-zinc-600 sm:inline">·</span>
      <p className="text-[11px] tracking-wide text-zinc-500">
        <span className="font-bold text-sky-600 dark:text-sky-400">{summary.pj} PJ</span>
        {' · '}
        <span className="font-bold text-emerald-600 dark:text-emerald-400">{summary.g} G</span>
        {' · '}
        <span className="font-bold text-amber-600 dark:text-amber-400">{summary.e} E</span>
        {' · '}
        <span className="font-bold text-cyan-600 dark:text-cyan-400">GF {summary.gf}</span>
        {' · '}
        <span className="font-bold text-orange-600 dark:text-orange-400">GC {summary.gc}</span>
      </p>
    </div>
  )
}

export default LastLossSummary
