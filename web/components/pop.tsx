import { useId } from 'react'

const FLAVORS = 6
const TOP = 24
const HEIGHT = 400
const LEFT = 'M212 24v400H58a22 22 0 0 1-22-22V190C36 92 112 24 212 24Z'
const RIGHT = 'M228 24v400h154a22 22 0 0 0 22-22V190C404 92 328 24 228 24Z'

/** Six wavy layers. The first bytes of the fingerprint set how thick each is, the next ones its flavor. */
function layers(hash: string, x0: number, x1: number) {
  const bytes = (hash.slice(2, 26).match(/../g) ?? []).map((pair) => Number.parseInt(pair, 16))
  const weights = bytes.slice(0, 6).map((byte) => 0.45 + byte / 255)
  const total = weights.reduce((sum, w) => sum + w, 0)
  const mid = (x0 + x1) / 2
  let y = TOP
  let last = -1
  return weights.map((weight, i) => {
    let flavor = (bytes[i + 6] ?? 0) % FLAVORS
    if (flavor === last) flavor = (flavor + 1) % FLAVORS
    last = flavor
    const top = Math.round(y)
    y += (weight / total) * HEIGHT
    const wave = top + (i % 2 ? 26 : -26)
    // Each layer runs to the bottom; the next one covers it
    const d =
      i === 0
        ? `M${x0} 0H${x1}V440H${x0}Z`
        : `M${x0} ${top}Q${(x0 + mid) / 2} ${wave} ${mid} ${top}T${x1} ${top}V440H${x0}Z`
    return { d, flavor }
  })
}

/**
 * A fingerprint drawn as a twin ice pop. The left half is the reader's copy, the right half is the one
 * that was frozen. Similar pops can exist, so the words beside it always come from comparing the
 * fingerprints themselves.
 */
export function Pop({
  hash,
  against = hash,
  state,
  size = 'lg',
  label,
}: {
  hash: string
  /** The frozen fingerprint, when it may differ from `hash` */
  against?: string
  /** waiting: the other half is still freezing */
  state: 'joined' | 'apart' | 'waiting'
  size?: 'sm' | 'lg'
  /** Leave out when nearby text says the same thing */
  label?: string
}) {
  const id = useId()
  const left = layers(hash, 30, 214)
  const right = layers(against, 226, 410)
  const drip = `var(--flavor-${left.at(-1)?.flavor})`
  return (
    <svg
      className={`pop pop-${size} pop-${state}`}
      viewBox="20 10 400 590"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <clipPath id={`${id}l`}>
        <path d={LEFT} />
      </clipPath>
      <clipPath id={`${id}r`}>
        <path d={RIGHT} />
      </clipPath>
      {size === 'lg' && <ellipse className="pop-puddle" cx="124" cy="582" rx="100" ry="15" fill={drip} />}
      <g className="pop-left">
        <rect className="pop-stick" x="104" y="410" width="42" height="160" rx="21" />
        <g clipPath={`url(#${id}l)`}>
          {left.map((l) => (
            <path key={l.d} d={l.d} fill={`var(--flavor-${l.flavor})`} />
          ))}
        </g>
        {size === 'lg' && (
          <>
            <path
              className="pop-drip"
              fill={drip}
              d="M50 400h150v24c-10 0-8 66-24 66s-12-52-28-52-10 30-24 30-10-34-26-34-10 74-26 74-10-60-22-60Z"
            />
            <path className="pop-shine" d="M72 190c4-54 36-92 80-110" />
          </>
        )}
      </g>
      <rect className="pop-stick" x="294" y="410" width="42" height="160" rx="21" />
      {state === 'waiting' ? (
        <path className="pop-empty" d={RIGHT} />
      ) : (
        <g clipPath={`url(#${id}r)`}>
          {right.map((l) => (
            <path key={l.d} d={l.d} fill={`var(--flavor-${l.flavor})`} />
          ))}
        </g>
      )}
    </svg>
  )
}
