import StatusBadge from './StatusBadge.jsx'

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

export default function RecordsTable({ records, loading, approvingId, onSelect, onApprove }) {
  if (records.length === 0) {
    return (
      <p className="p-8 text-center text-sm text-slate-500">
        {loading ? 'Loading records…' : 'No records to show'}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-slate-500">
          <tr>
            {['Business', 'City', 'Status', 'Completeness', 'Action'].map((heading) => (
              <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((record) => {
            const locked = record.is_locked || record.status === 'LOCKED'
            return (
              <tr
                key={record.id}
                tabIndex={0}
                onClick={() => onSelect(record)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && event.target === event.currentTarget) onSelect(record)
                }}
                className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="px-4 py-3 font-medium">{record.business_name}</td>
                <td className="px-4 py-3">{record.city}</td>
                <td className="px-4 py-3"><StatusBadge status={record.status} /></td>
                <td className="px-4 py-3">{record.completeness_score}%</td>
                <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                  <button
                    type="button"
                    disabled={locked || record.status !== 'PENDING' || approvingId !== null}
                    title={locked ? 'Locked records cannot be changed' : undefined}
                    onClick={() => onApprove(record)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {locked && <LockIcon />}
                    {approvingId === record.id ? 'Approving…' : 'Approve Sync'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
