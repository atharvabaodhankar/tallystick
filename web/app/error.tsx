'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="narrow page empty">
      <h1>This page didn’t load</h1>
      <p>The service may be waking up, which can take up to a minute.</p>
      <button type="button" className="button button-primary" onClick={reset}>
        Try again
      </button>
    </main>
  )
}
