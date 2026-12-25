'use client'

import { type ReactNode, useEffect, useRef } from 'react'

type Thing = { r: number; left: number; top: number; w: number; h: number; tilt: number; art: ReactNode }

/** Where everything rests before the script runs, and where it stays with reduced motion. */
const things: Thing[] = [
  {
    r: 74,
    left: 4,
    top: 76,
    w: 130,
    h: 190,
    tilt: -18,
    art: (
      <>
        <path d="M55 130h20v46a10 10 0 0 1-20 0z" fill="#D9A05B" />
        <path d="M15 62a50 50 0 0 1 100 0v66a10 10 0 0 1-10 10H25a10 10 0 0 1-10-10z" fill="#E11D4B" />
        <path d="M15 74c20-12 34 12 52 0s32-12 48 0v28c-16-12-30 12-48 0s-32 12-52 0z" fill="#FFF" />
        <path d="M34 54a31 31 0 0 1 18-22" stroke="#FFF" strokeWidth="9" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  {
    r: 54,
    left: 15,
    top: 140,
    w: 108,
    h: 108,
    tilt: 9,
    art: (
      <>
        <rect x="6" y="6" width="96" height="96" rx="24" fill="#FFF" />
        <rect x="20" y="20" width="68" height="68" rx="15" fill="#8AD4FF" />
        <path
          d="M32 52V42a10 10 0 0 1 10-10h12"
          stroke="#FFF"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
      </>
    ),
  },
  {
    r: 72,
    left: 24,
    top: 76,
    w: 130,
    h: 176,
    tilt: 14,
    art: (
      <>
        <path
          d="M30 8h50l38 38v104a18 18 0 0 1-18 18H30a18 18 0 0 1-18-18V26A18 18 0 0 1 30 8Z"
          fill="#FFF"
        />
        <path d="M80 8l38 38H96a16 16 0 0 1-16-16z" fill="#FFB938" />
        <path d="M36 74h58M36 98h58M36 122h34" stroke="#1B1464" strokeWidth="10" strokeLinecap="round" />
      </>
    ),
  },
  {
    r: 78,
    left: 36,
    top: 54,
    w: 150,
    h: 200,
    tilt: -7,
    art: (
      <>
        <path d="M65 136h20v50a10 10 0 0 1-20 0z" fill="#D9A05B" />
        <path d="M75 8 138 128a12 12 0 0 1-10 17H22a12 12 0 0 1-10-17Z" fill="#19B88A" />
        <path d="M75 8 48 60c12 12 22-8 32 2 8 8 14 4 22-2Z" fill="#FFF" />
        <path d="M64 96v14M90 92v14M76 118v12" stroke="#0E6B51" strokeWidth="8" strokeLinecap="round" />
      </>
    ),
  },
  {
    r: 50,
    left: 48,
    top: 148,
    w: 100,
    h: 100,
    tilt: 0,
    art: (
      <>
        <circle cx="50" cy="50" r="46" fill="var(--berry)" />
        <path
          d="m28 52 15 15 30-33"
          stroke="#FFF"
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </>
    ),
  },
  {
    r: 76,
    left: 57,
    top: 62,
    w: 140,
    h: 190,
    tilt: 11,
    art: (
      <>
        <path d="M36 130h16v46a8 8 0 0 1-16 0zM88 130h16v46a8 8 0 0 1-16 0z" fill="#D9A05B" />
        <path d="M67 10v128H20a10 10 0 0 1-10-10V66c0-32 24-56 57-56Z" fill="#FFB938" />
        <path d="M73 10v128h47a10 10 0 0 0 10-10V66c0-32-24-56-57-56Z" fill="#FF7A3D" />
        <path d="M28 64a35 35 0 0 1 20-28" stroke="#FFF" strokeWidth="9" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  {
    r: 54,
    left: 69,
    top: 140,
    w: 108,
    h: 108,
    tilt: -16,
    art: (
      <>
        <rect x="6" y="6" width="96" height="96" rx="24" fill="#FFF" />
        <rect x="20" y="20" width="68" height="68" rx="15" fill="#FF9DB6" />
        <path
          d="M32 52V42a10 10 0 0 1 10-10h12"
          stroke="#FFF"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
      </>
    ),
  },
  {
    r: 74,
    left: 78,
    top: 72,
    w: 130,
    h: 190,
    tilt: 16,
    art: (
      <>
        <path d="M55 130h20v46a10 10 0 0 1-20 0z" fill="#D9A05B" />
        <path d="M15 62a50 50 0 0 1 100 0v66a10 10 0 0 1-10 10H25a10 10 0 0 1-10-10z" fill="var(--berry)" />
        <path
          d="M15 92c20-12 34 12 52 0s32-12 48 0v36a10 10 0 0 1-10 10H25a10 10 0 0 1-10-10z"
          fill="#3C9DFF"
        />
        <path d="M34 54a31 31 0 0 1 18-22" stroke="#FFF" strokeWidth="9" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  {
    r: 56,
    left: 89,
    top: 136,
    w: 112,
    h: 112,
    tilt: 0,
    art: (
      <>
        <circle cx="56" cy="56" r="50" fill="#FFB938" />
        <circle cx="56" cy="56" r="39" fill="#FFF" />
        <path d="M56 22v68M22 56h68M32 32l48 48M80 32 32 80" stroke="#FFB938" strokeWidth="7" />
      </>
    ),
  },
]

const SMALL = 760
const FLOOR = 26

/** Ice pops you can throw around. Each one is a circle to the physics, which is close enough for a pile. */
export function Pile() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const pit = ref.current
    if (!pit) return
    const quiet = matchMedia('(prefers-reduced-motion: reduce)')
    let stop: (() => void) | null = null
    let width = 0
    const restart = () => {
      width = pit.clientWidth
      stop?.()
      stop = quiet.matches ? null : drop(pit)
    }
    // Width only: phones change the height whenever the address bar slides away
    const resized = new ResizeObserver(() => pit.clientWidth !== width && restart())
    resized.observe(pit) // also reports the first size, which starts the pile
    quiet.addEventListener('change', restart)
    return () => {
      resized.disconnect()
      quiet.removeEventListener('change', restart)
      stop?.()
    }
  }, [])
  return (
    <div
      ref={ref}
      className="pile"
      role="img"
      aria-label="Ice pops, ice cubes and a document in a pile. You can drag them around."
    >
      {things.map((t) => (
        <div key={t.left} data-r={t.r} style={{ left: `${t.left}%`, top: t.top, width: t.w, height: t.h }}>
          <svg viewBox={`0 0 ${t.w} ${t.h}`} style={{ transform: `rotate(${t.tilt}deg)` }} aria-hidden="true">
            {t.art}
          </svg>
        </div>
      ))}
    </div>
  )
}

function drop(pit: HTMLElement) {
  const els = [...pit.children] as HTMLElement[]
  const small = pit.clientWidth < SMALL
  const bodies = els.map((el, i) => {
    const x = el.offsetLeft + el.offsetWidth / 2
    const y = el.offsetTop + el.offsetHeight / 2
    return {
      el,
      homeX: x,
      homeY: y,
      r: Number(el.dataset.r) * (small ? 0.62 : 1), // matches the smaller size in landing.css
      x: Math.min(x, pit.clientWidth - 40),
      y: small ? -i * 70 : y - 260 - (i % 3) * 130,
      vx: i % 2 ? 1.5 : -1.5,
      vy: 0,
      angle: 0,
      spin: 0,
    }
  })
  let frame = 0
  let held: (typeof bodies)[number] | null = null
  let pointer = { x: 0, y: 0 }
  let calm = 0

  const at = (e: PointerEvent) => {
    const box = pit.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }

  function step() {
    const width = pit.clientWidth
    const floor = pit.clientHeight - FLOOR
    for (const b of bodies) {
      if (b === held) {
        b.vx = (pointer.x - b.x) * 0.3
        b.vy = (pointer.y - b.y) * 0.3
      } else b.vy += 0.75
      b.vx *= 0.99
      b.vy *= 0.995
      b.x += b.vx
      b.y += b.vy
      if (b.y + b.r > floor) {
        b.y = floor - b.r
        b.vy *= -0.38
        b.vx *= 0.94
      }
      if (b.x < b.r) {
        b.x = b.r
        b.vx = Math.abs(b.vx) * 0.6
      } else if (b.x > width - b.r) {
        b.x = width - b.r
        b.vx = -Math.abs(b.vx) * 0.6
      }
    }
    // A few passes, so a stack settles instead of sinking into itself
    for (let pass = 0; pass < 4; pass++) {
      bodies.forEach((a, i) => {
        for (const b of bodies.slice(i + 1)) {
          const dx = b.x - a.x
          const dy = b.y - a.y
          const distance = Math.hypot(dx, dy) || 1
          const overlap = a.r + b.r - distance
          if (overlap <= 0) continue
          const nx = dx / distance
          const ny = dy / distance
          a.x -= (nx * overlap) / 2
          a.y -= (ny * overlap) / 2
          b.x += (nx * overlap) / 2
          b.y += (ny * overlap) / 2
          const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (closing >= 0) continue
          const push = closing * 0.68
          a.vx += nx * push
          a.vy += ny * push
          b.vx -= nx * push
          b.vy -= ny * push
        }
      })
    }
    let energy = 0
    for (const b of bodies) {
      b.spin = b.spin * 0.86 + (b.vx / b.r) * 8
      b.angle = (b.angle + b.spin) * 0.985
      energy += Math.abs(b.vx) + Math.abs(b.vy)
      b.el.style.transform = `translate(${b.x - b.homeX}px, ${b.y - b.homeY}px) rotate(${b.angle}deg)`
    }
    calm = energy < 9 && !held ? calm + 1 : 0
    frame = calm > 90 ? 0 : requestAnimationFrame(step) // sleeps once everything has settled
  }
  function wake() {
    calm = 0
    if (!frame) frame = requestAnimationFrame(step)
  }
  function down(e: PointerEvent) {
    const el = (e.target as Element).closest('[data-r]')
    held = bodies.find((b) => b.el === el) ?? null
    if (!held) return
    pointer = at(e)
    if (e.pointerType === 'mouse') e.preventDefault()
    wake()
  }
  function move(e: PointerEvent) {
    const now = at(e)
    if (held) {
      pointer = now
      return
    }
    if (e.pointerType !== 'mouse') return
    for (const b of bodies) {
      const dx = b.x - now.x
      const dy = b.y - now.y
      const distance = Math.hypot(dx, dy)
      if (!distance || distance > b.r + 14) continue
      b.vx += (dx / distance) * 1.4
      b.vy += (dy / distance) * 1.4 - 0.5
      wake()
    }
  }
  const up = () => {
    held = null
  }
  pit.addEventListener('pointerdown', down)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  wake()
  return () => {
    cancelAnimationFrame(frame)
    pit.removeEventListener('pointerdown', down)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
    for (const el of els) el.style.transform = ''
  }
}
