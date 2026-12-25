const W = 320
const H = 100
const GAP = 18

const bytes = (hash: string) => (hash.slice(2).match(/../g) ?? []).map((pair) => Number.parseInt(pair, 16))
const depth = (byte: number) => 20 + (byte / 255) * 60

/** How many of the 32 notches differ. */
export function mismatches(a: string, b: string) {
  const other = bytes(b)
  return bytes(a).filter((byte, i) => byte !== other[i]).length
}

/** The cut line, stepped left to right or back again. */
function edge(values: number[], shift = 0) {
  const column = W / values.length
  return values.map((v, i) => `H${i * column} V${depth(v) + shift} H${(i + 1) * column}`).join(' ')
}

/**
 * A fingerprint drawn as a split tally stick: 32 bytes, 32 notches.
 * Small ones show the first 16, which is plenty to tell records apart in a list.
 * The top half is the reader's copy, the bottom half is the one on record.
 */
export function Tally({
  hash,
  against = hash,
  state,
  size = 'lg',
  label,
}: {
  hash: string
  /** The fingerprint on record, when it may differ from `hash` */
  against?: string
  /** waiting: the other half does not exist yet */
  state: 'joined' | 'apart' | 'waiting'
  size?: 'sm' | 'lg'
  /** Leave out when nearby text says the same thing */
  label?: string
}) {
  const small = size === 'sm'
  const count = small ? 16 : 32
  const top = bytes(hash).slice(0, count)
  const bottom = bytes(against).slice(0, count)
  const column = W / count
  // Outer corners are rounded; the drawing is stretched to fit, hence two radii
  const [rx, ry] = small ? [10, 12] : [4, 8]
  const base = H + GAP
  const upper = `M0 ${ry} V${depth(top[0] ?? 0)} ${edge(top)} V${ry} Q${W} 0 ${W - rx} 0 H${rx} Q0 0 0 ${ry} Z`
  const lower = `M0 ${base - ry} V${depth(bottom[0] ?? 0) + GAP} ${edge(bottom, GAP)} V${base - ry} Q${W} ${base} ${W - rx} ${base} H${rx} Q0 ${base} 0 ${base - ry} Z`
  return (
    <svg
      className={`tally tally-${size} tally-${state}`}
      viewBox={small ? `0 ${GAP / 2} ${W} ${H}` : `0 0 ${W} ${H + GAP}`}
      preserveAspectRatio="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path className="tally-lower" d={lower} />
      <g className="tally-upper">
        <path d={upper} />
        {state === 'apart' &&
          top.map((byte, i) =>
            byte === bottom[i] ? null : (
              <rect
                key={i}
                className="tally-odd"
                x={i * column}
                y={depth(byte) - 5}
                width={column}
                height={5}
              />
            )
          )}
      </g>
    </svg>
  )
}
