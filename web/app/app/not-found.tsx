import Link from 'next/link'

export default function RecordNotFound() {
  return (
    <div className="empty">
      <h1>We can’t find that file</h1>
      <p>It may belong to another account. Your own files are all in the list.</p>
      <Link className="button button-primary" href="/app/records">
        See my files
      </Link>
    </div>
  )
}
