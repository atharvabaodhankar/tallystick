import Link from 'next/link'

export default function RecordNotFound() {
  return (
    <div className="empty">
      <h1>No such record</h1>
      <p>It may belong to another account. Your own records are all in the list.</p>
      <Link className="button button-primary" href="/app/records">
        See all records
      </Link>
    </div>
  )
}
