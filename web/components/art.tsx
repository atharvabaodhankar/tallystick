import type { ReactNode } from 'react'

// Illustrations for the landing page. The words beside them say the same thing, so all are hidden from
// screen readers. The moving parts are classes in landing.css.

const art = (viewBox: string, children: ReactNode) => (
  <svg viewBox={viewBox} aria-hidden="true">
    {children}
  </svg>
)

export const Flat = () =>
  art(
    '0 0 160 160',
    <>
      <path
        d="M80 18 146 74a8 8 0 0 1-6 14h-8v44a12 12 0 0 1-12 12H40a12 12 0 0 1-12-12V88h-8a8 8 0 0 1-6-14Z"
        fill="#1B1464"
      />
      <rect x="62" y="92" width="36" height="52" rx="10" fill="#FFB938" />
      <circle cx="88" cy="120" r="4.5" fill="#1B1464" />
      <rect x="92" y="56" width="22" height="22" rx="6" fill="#FFF" />
    </>
  )
export const Quote = () =>
  art(
    '0 0 160 160',
    <>
      <rect x="30" y="14" width="100" height="132" rx="18" fill="#FFF" />
      <path d="M50 44h60M50 64h38" stroke="#1B1464" strokeWidth="9" strokeLinecap="round" />
      <rect x="46" y="84" width="68" height="40" rx="14" fill="#E11D4B" />
      <path d="M62 104h36" stroke="#FFF" strokeWidth="8" strokeLinecap="round" />
    </>
  )
export const Certificate = () =>
  art(
    '0 0 160 160',
    <>
      <rect x="12" y="26" width="136" height="92" rx="18" fill="#FFF" />
      <path d="M34 52h64M34 72h44" stroke="#1B1464" strokeWidth="9" strokeLinecap="round" />
      <path d="M96 104l-8 44 22-12 22 12-8-44z" fill="#D9184A" />
      <circle cx="110" cy="92" r="24" fill="#FFB938" />
      <path
        d="m100 92 7 7 13-14"
        stroke="#FFF"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </>
  )
export const Design = () =>
  art(
    '0 0 160 160',
    <>
      <rect x="14" y="20" width="132" height="104" rx="18" fill="#1B1464" />
      <circle cx="50" cy="54" r="14" fill="#FFB938" />
      <path d="M26 112 62 74l22 22 20-26 30 42z" fill="#19B88A" />
      <path d="M52 142h56" stroke="#1B1464" strokeWidth="12" strokeLinecap="round" />
    </>
  )
export const PickFile = () =>
  art(
    '0 0 300 220',
    <>
      <g className="dunk">
        <path
          d="M118 20h44l28 28v76a14 14 0 0 1-14 14h-58a14 14 0 0 1-14-14V34a14 14 0 0 1 14-14Z"
          fill="#8AD4FF"
        />
        <path d="M162 20l28 28h-16a12 12 0 0 1-12-12z" fill="#FFB938" />
        <path d="M124 72h46M124 92h46M124 112h26" stroke="#1B1464" strokeWidth="8" strokeLinecap="round" />
      </g>
      <path d="M66 128h168l-12 70a14 14 0 0 1-14 12H92a14 14 0 0 1-14-12z" fill="#E11D4B" />
      <path d="M100 150l5 34" stroke="#FFF" strokeWidth="10" strokeLinecap="round" />
    </>
  )
export const Tray = () =>
  art(
    '0 0 300 220',
    <>
      <rect x="50" y="30" width="200" height="170" rx="30" fill="#0E8A67" />
      <rect x="68" y="48" width="74" height="60" rx="16" fill="#FFF" />
      <rect x="158" y="48" width="74" height="60" rx="16" fill="#8AD4FF" />
      <rect x="68" y="122" width="74" height="60" rx="16" fill="#FFB938" />
      <g className="dunk">
        <rect x="158" y="106" width="74" height="60" rx="16" fill="#E11D4B" />
        <path
          d="M174 134v-4a8 8 0 0 1 8-8h8"
          stroke="#FFF"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </>
  )
export const Halves = () =>
  art(
    '0 0 300 220',
    <>
      <g className="snap-l">
        <rect x="108" y="140" width="18" height="70" rx="9" fill="#C98A45" />
        <path d="M147 14v136H98a12 12 0 0 1-12-12V76c0-36 26-62 61-62Z" fill="#E11D4B" />
        <path d="M86 84c20-12 40 12 61 0v28c-21 12-41-12-61 0z" fill="#FFF" />
      </g>
      <g className="snap-r">
        <rect x="174" y="140" width="18" height="70" rx="9" fill="#C98A45" />
        <path d="M153 14v136h49a12 12 0 0 0 12-12V76c0-36-26-62-61-62Z" fill="#E11D4B" />
        <path d="M153 84c21 12 41-12 61 0v28c-20-12-40 12-61 0z" fill="#FFF" />
      </g>
    </>
  )
export const ReadFile = () =>
  art(
    '0 0 200 150',
    <g className="dunk">
      <path
        d="M66 12h46l28 28v84a14 14 0 0 1-14 14H66a14 14 0 0 1-14-14V26a14 14 0 0 1 14-14Z"
        fill="#1B1464"
      />
      <path d="M112 12l28 28h-16a12 12 0 0 1-12-12z" fill="#FFB938" />
      <path d="M72 68h48M72 88h48M72 108h28" stroke="#FFF" strokeWidth="8" strokeLinecap="round" />
    </g>
  )
export const SmallPop = () =>
  art(
    '0 0 34 44',
    <>
      <path d="M8 28h5v13a2.5 2.5 0 0 1-5 0zM21 28h5v13a2.5 2.5 0 0 1-5 0z" fill="#D9A05B" />
      <path
        d="M16 1v29H4a3 3 0 0 1-3-3V14C1 6.5 7.5 1 16 1ZM18 1v29h12a3 3 0 0 0 3-3V14C33 6.5 26.5 1 18 1Z"
        fill="#19B88A"
      />
      <path d="M1 12c5-3 10 3 15 0v7c-5 3-10-3-15 0zM18 12c5 3 10-3 15 0v7c-5-3-10 3-15 0z" fill="#FFB938" />
    </>
  )
export const Collect = () =>
  art(
    '0 0 200 150',
    <>
      <rect x="30" y="16" width="140" height="118" rx="24" fill="#0E8A67" />
      <rect x="44" y="30" width="50" height="40" rx="12" fill="#FFF" />
      <rect x="106" y="30" width="50" height="40" rx="12" fill="#8AD4FF" />
      <rect x="44" y="82" width="50" height="40" rx="12" fill="#FFB938" />
      <g className="dunk">
        <rect x="106" y="74" width="50" height="40" rx="12" fill="#E11D4B" />
      </g>
    </>
  )
export const Book = () =>
  art(
    '0 0 200 150',
    <>
      <path d="M96 34C78 20 54 16 28 17a8 8 0 0 0-8 8v88a8 8 0 0 0 8 8c26 0 50 4 68 18z" fill="#1B1464" />
      <path d="M104 34c18-14 42-18 68-17a8 8 0 0 1 8 8v88a8 8 0 0 1-8 8c-26 0-50 4-68 18z" fill="#3C9DFF" />
      <path
        d="M38 48c14 1 26 4 38 10M38 72c14 1 26 4 38 10"
        stroke="#FFF"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="m124 72 12 12 24-28"
        stroke="#FFF"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </>
  )

/** The section above dripping into this one. `from` is its color. */
export function Drip({ from, flip = false }: { from: string; flip?: boolean }) {
  return (
    <svg
      className={`drip ${flip ? 'drip-flip' : ''}`}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 0h1440v24c-34 0-32 62-58 62s-20-50-60-50-34 78-62 78-24-70-66-70-46 34-90 34-40-46-92-46-34 86-62 86-22-76-70-76-50 40-98 40-46-52-94-52-30 72-56 72-26-60-72-60-44 30-90 30-36-36-84-36-34 80-60 80-22-70-66-70-42 36-90 36S70 40 44 40 24 60 0 60Z"
        fill={from}
      />
    </svg>
  )
}
