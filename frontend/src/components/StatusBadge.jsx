const COLORS = {
  SYNCED: 'bg-emerald-100 text-emerald-800',
  PENDING: 'bg-amber-100 text-amber-800',
  LOCKED: 'bg-slate-200 text-slate-700',
  ERROR: 'bg-rose-100 text-rose-800',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${COLORS[status]}`}>
      {status}
    </span>
  )
}
