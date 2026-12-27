import { useEffect, useRef } from 'react'
import StatusBadge from './StatusBadge.jsx'

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : 'Never'
}

export default function DetailDrawer({ record, onClose }) {
  const closeButton = useRef(null)

  useEffect(() => {
    closeButton.current.focus()
  }, [])

  useEffect(() => {
    const handleKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const details = [
    ['City', record.city],
    ['Completeness score', `${record.completeness_score}%`],
    ['Error message', record.error_message || 'No errors'],
    ['Created at', formatDate(record.created_at)],
    ['Updated at', formatDate(record.updated_at)],
    ['Last synced at', formatDate(record.last_synced_at)],
  ]

  return (
    <div className="fixed inset-0 flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={record.business_name}
        onClick={(event) => event.stopPropagation()}
        className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{record.business_name}</h2>
          <button ref={closeButton} type="button" onClick={onClose} className="text-sm text-slate-500">
            Close
          </button>
        </div>
        <div className="mt-3"><StatusBadge status={record.status} /></div>
        <dl className="mt-6 space-y-4">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs uppercase text-slate-500">{label}</dt>
              <dd className="mt-1 text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  )
}
