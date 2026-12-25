export default function Loading() {
  return (
    <div role="status" className="skeleton">
      <span className="sr-only">Loading</span>
      <i className="bone bone-title" />
      <i className="bone bone-block" />
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className="bone" />
      ))}
    </div>
  )
}
