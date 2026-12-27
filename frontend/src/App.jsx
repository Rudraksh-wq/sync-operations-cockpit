import { useCallback, useEffect, useRef, useState } from 'react'
import { approveRecord, fetchRecords, fetchSummary } from './api.js'
import DetailDrawer from './components/DetailDrawer.jsx'
import KpiCards from './components/KpiCards.jsx'
import OfflineBanner from './components/OfflineBanner.jsx'
import RecordsTable from './components/RecordsTable.jsx'

const PAGE_SIZE = 8
const REFRESH_MS = 15000
const FILTERS = ['', 'SYNCED', 'PENDING', 'LOCKED', 'ERROR']

export default function App() {
  const [summary, setSummary] = useState(null)
  const [records, setRecords] = useState([])
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState('')
  const [searchText, setSearchText] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [approvingId, setApprovingId] = useState(null)
  const [updatedAt, setUpdatedAt] = useState(null)
  const latestRequest = useRef(0)

  const loadData = useCallback(async () => {
    const requestId = ++latestRequest.current
    setLoading(true)
    try {
      const [summaryData, recordData] = await Promise.all([
        fetchSummary(),
        fetchRecords({ status, search, page, limit: PAGE_SIZE }),
      ])
      if (requestId !== latestRequest.current) return

      const lastPage = Math.max(1, Math.ceil(recordData.total / PAGE_SIZE))
      if (page > lastPage) {
        setPage(lastPage)
        return
      }

      setSummary(summaryData)
      setRecords(recordData.items)
      setTotal(recordData.total)
      setSelected((current) => recordData.items.find((item) => item.id === current?.id) ?? current)
      setUpdatedAt(new Date())
      setLoadError('')
    } catch (error) {
      if (requestId === latestRequest.current) setLoadError(error.message)
    } finally {
      if (requestId === latestRequest.current) setLoading(false)
    }
  }, [status, search, page])

  const loadRef = useRef(loadData)

  useEffect(() => {
    loadRef.current = loadData
    loadData()
  }, [loadData])

  useEffect(() => {
    if (!autoRefresh) return
    const timer = setInterval(() => loadRef.current(), REFRESH_MS)
    return () => clearInterval(timer)
  }, [autoRefresh])

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchText.trim()
      if (trimmed !== search) {
        setSearch(trimmed)
        setPage(1)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [searchText, search])

  async function handleApprove(record) {
    setApprovingId(record.id)
    setNotice('')
    try {
      const updated = await approveRecord(record.id)
      setRecords((current) => current.map((item) => item.id === updated.id ? updated : item))
      setSelected((current) => (current?.id === updated.id ? updated : current))
    } catch (error) {
      setNotice(`Could not approve ${record.business_name}: ${error.message}`)
    } finally {
      setApprovingId(null)
      loadRef.current()
    }
  }

  function changeStatus(value) {
    setStatus(value)
    setPage(1)
  }

  return (
    <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Sync Operations Cockpit</h1>
          <p className="text-sm text-slate-500">
            {updatedAt ? `Last updated ${updatedAt.toLocaleTimeString()}` : 'Waiting for data'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              role="switch"
              className="peer sr-only"
              checked={autoRefresh}
              onChange={(event) => setAutoRefresh(event.target.checked)}
            />
            <span className="relative h-5 w-9 rounded-full bg-slate-300 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:bg-emerald-600 peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-slate-900" />
            15s Auto-Refresh
          </label>
          <button
            type="button"
            onClick={() => loadRef.current()}
            disabled={loading}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      {loadError && (
        <OfflineBanner
          message={loadError}
          hasData={summary !== null}
          onRetry={() => loadRef.current()}
        />
      )}

      {notice && (
        <div role="alert" className="flex justify-between gap-3 rounded-md border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')}>Dismiss</button>
        </div>
      )}

      <KpiCards summary={summary} />

      <section className="rounded-lg bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex flex-wrap gap-1">
            {FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={status === value}
                onClick={() => changeStatus(value)}
                className={`rounded-md px-3 py-1.5 text-sm ${status === value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {value || 'ALL'}
                {summary && ` (${value ? summary.status_counts[value] : summary.total_records})`}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label="Search by business name or city"
            placeholder="Search business or city"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm sm:w-64"
          />
        </div>

        <RecordsTable
          records={records}
          loading={loading}
          approvingId={approvingId}
          onSelect={setSelected}
          onApprove={handleApprove}
        />

        <div className="flex items-center justify-between border-t border-slate-200 p-4 text-sm">
          <span className="text-slate-500">{total} records</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page} of {Math.max(1, Math.ceil(total / PAGE_SIZE))}</span>
            <button
              type="button"
              disabled={page * PAGE_SIZE >= total}
              onClick={() => setPage(page + 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {selected && <DetailDrawer record={selected} onClose={() => setSelected(null)} />}
    </main>
  )
}
