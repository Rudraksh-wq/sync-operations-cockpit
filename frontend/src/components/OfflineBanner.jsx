export default function OfflineBanner({ message, hasData, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <div>
        <p className="font-semibold">Unable to load data from the API</p>
        <p>
          {message}. {hasData ? 'Showing the last loaded data.' : 'Start the backend and try again.'}
        </p>
      </div>
      <button type="button" onClick={onRetry} className="rounded-md bg-amber-900 px-4 py-2 font-medium text-white">
        Retry
      </button>
    </div>
  )
}
