'use client'

export default function AppError({ reset }: { reset: () => void }) {
  return (
    <div className="empty">
      <h1>This page didn’t load</h1>
      <p>Your records are safe. The service may be waking up, which can take up to a minute.</p>
      <button type="button" className="button button-primary" onClick={reset}>
        Try again
      </button>
    </div>
  )
}
