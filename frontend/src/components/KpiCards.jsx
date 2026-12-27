export default function KpiCards({ summary }) {
  const counts = summary?.status_counts
  const cards = [
    { label: 'Total Records', value: summary?.total_records },
    { label: 'Sync Readiness', value: summary && `${summary.sync_readiness_pct}%` },
    { label: 'Avg Completeness', value: summary && `${summary.avg_completeness_score}%` },
    {
      label: 'Needs Attention',
      value: counts && counts.PENDING + counts.ERROR,
      hint: counts && `${counts.PENDING} pending, ${counts.ERROR} error`,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className="mt-1 text-3xl font-semibold">{card.value ?? '—'}</p>
          {card.hint && <p className="text-xs text-slate-500">{card.hint}</p>}
        </div>
      ))}
    </div>
  )
}
