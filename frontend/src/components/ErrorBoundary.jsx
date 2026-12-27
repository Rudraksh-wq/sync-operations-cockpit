import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div role="alert" className="p-8 text-center">
        <p>Something went wrong while showing the dashboard.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-white">
          Reload
        </button>
      </div>
    )
  }
}
