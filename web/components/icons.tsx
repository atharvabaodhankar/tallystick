import type { ReactNode } from 'react'

// Drawn by hand for Tallystick on a 24-unit grid. The rules are in docs/brand.md, the colors in base.css.

export type IconProps = { size?: number; className?: string; title?: string }

function icon(name: string, art: ReactNode) {
  function Icon({ size = 22, className = '', title }: IconProps) {
    return (
      // biome-ignore lint/a11y/noSvgWithoutTitle: decorative icons are aria-hidden, others get a title
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={`icon ${className}`}
        {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
      >
        {title && <title>{title}</title>}
        {art}
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}

export const Overview = icon(
  'Overview',
  <>
    <rect className="i-ink" x="2" y="2" width="9" height="12" rx="3.5" />
    <rect className="i-red" x="13" y="2" width="9" height="7" rx="3" />
    <rect className="i-yellow" x="2" y="16" width="9" height="6" rx="3" />
    <rect className="i-ink" x="13" y="11" width="9" height="11" rx="3.5" />
  </>
)
export const Records = icon(
  'Records',
  <>
    <path className="i-ink" d="M5 15h2.6v5.7a1.3 1.3 0 0 1-2.6 0zM16.4 15H19v5.7a1.3 1.3 0 0 1-2.6 0z" />
    <path
      className="i-red"
      d="M1.5 7.5a4.8 4.8 0 0 1 9.6 0V16a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 16z"
    />
    <path
      className="i-blue"
      d="M12.9 7.5a4.8 4.8 0 0 1 9.6 0V16a1.5 1.5 0 0 1-1.5 1.5h-6.6a1.5 1.5 0 0 1-1.5-1.5z"
    />
    <path className="l-cut" d="M4.6 7.8a2 2 0 0 1 1-1.7M16 7.8a2 2 0 0 1 1-1.7" />
  </>
)
export const Key = icon(
  'Key',
  <>
    <path d="M12 12 20.5 3.5M17 7l3.2 3.2" />
    <circle className="i-yellow" cx="8" cy="16" r="6.3" />
    <circle className="i-cut" cx="7" cy="17" r="2" />
  </>
)
export const Settings = icon(
  'Settings',
  <>
    <path d="M3 7h18M3 17h18" />
    <circle className="i-red" cx="8.5" cy="7" r="4.3" />
    <circle className="i-blue" cx="15.5" cy="17" r="4.3" />
  </>
)
export const Verify = icon(
  'Verify',
  <>
    <path
      className="i-green"
      d="M12 1.5c2 0 2.7 1.8 4.5 2.2s3.4-.2 4.4 1.4-.3 3 .2 4.9 1.9 2.7 1.4 4.5-2.4 1.9-3.6 3.3-1 3.3-2.7 4-2.6-.8-4.2-.8-2.7 1.5-4.4.8-1.5-2.6-2.7-4S2 16.3 1.5 14.5 2.5 11.9 3 10 1.9 6.7 2.9 5.1 5.7 4.1 7.5 3.7 10 1.5 12 1.5Z"
    />
    <path className="l-cut" d="m7.8 12.2 3 3 5.6-6.2" strokeWidth="2.8" />
  </>
)
export const Docs = icon(
  'Docs',
  <>
    <path
      className="i-ink"
      d="M11 6.5C9 4.3 6 3.5 3 3.6a1.5 1.5 0 0 0-1.5 1.5v11.6a1.5 1.5 0 0 0 1.5 1.5c3 0 6 .7 8 2.8z"
    />
    <path
      className="i-blue"
      d="M13 6.5c2-2.2 5-3 8-2.9a1.5 1.5 0 0 1 1.5 1.5v11.6a1.5 1.5 0 0 1-1.5 1.5c-3 0-6 .7-8 2.8z"
    />
  </>
)
export const Search = icon(
  'Search',
  <>
    <path d="m16.5 16.5 4.5 4.5" strokeWidth="4" />
    <circle className="i-blue" cx="10" cy="10" r="8.5" />
    <path className="l-cut" d="M6.2 9.6a4 4 0 0 1 3-3.2" />
  </>
)
export const Plus = icon('Plus', <path className="l-red" d="M12 4v16M4 12h16" strokeWidth="5" />)
export const Upload = icon(
  'Upload',
  <>
    <path
      className="i-blue"
      d="M2 15.5a2 2 0 0 1 4 0V17h12v-1.5a2 2 0 0 1 4 0V18a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"
    />
    <path d="M12 13V3.5M7.5 7.5 12 3l4.5 4.5" />
  </>
)
export const Download = icon(
  'Download',
  <>
    <path
      className="i-blue"
      d="M2 15.5a2 2 0 0 1 4 0V17h12v-1.5a2 2 0 0 1 4 0V18a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z"
    />
    <path d="M12 3v9.5M7.5 8.5 12 13l4.5-4.5" />
  </>
)
export const File = icon(
  'File',
  <>
    <path
      className="i-ink"
      d="M7 1.5h7L21 8.5V19a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 19V5A3.5 3.5 0 0 1 7 1.5Z"
    />
    <path className="i-yellow" d="M14 1.5 21 8.5h-4a3 3 0 0 1-3-3z" />
    <path className="l-cut" d="M8 13h8M8 17.5h4.5" />
  </>
)
export const Text = icon(
  'Text',
  <>
    <path d="M4 7V4.5h16V7M12 4.5v15" strokeWidth="3.6" />
    <path className="l-red" d="M8.5 20h7" strokeWidth="3.6" />
  </>
)
export const Copy = icon(
  'Copy',
  <>
    <rect className="i-yellow" x="8" y="1.5" width="14" height="15" rx="4" />
    <rect className="i-ink" x="2" y="7.5" width="14" height="15" rx="4" />
  </>
)
export const Check = icon('Check', <path className="l-green" d="m4 13 5.5 5.5L20.5 6" strokeWidth="4.6" />)
export const Close = icon('Close', <path d="m5.5 5.5 13 13M18.5 5.5l-13 13" strokeWidth="4.2" />)
export const Waiting = icon(
  'Waiting',
  <>
    <path className="i-ink" d="M10.7 17h2.6v5a1.3 1.3 0 0 1-2.6 0z" />
    <path className="i-yellow" d="M5 8.5a7 7 0 0 1 14 0V16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
    <path className="l-cut" d="M12 6v4l2.5 2" />
  </>
)
export const Frozen = icon(
  'Frozen',
  <>
    <path className="i-ink" d="M10.7 17h2.6v5a1.3 1.3 0 0 1-2.6 0z" />
    <path className="i-green" d="M5 8.5a7 7 0 0 1 14 0V16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
    <path className="l-cut" d="m8.8 10.5 2.3 2.3 4.2-4.8" />
  </>
)
export const Melted = icon(
  'Melted',
  <>
    <path className="i-ink" d="M10.7 14h2.6v8a1.3 1.3 0 0 1-2.6 0z" />
    <path
      className="i-red"
      d="M5 8a7 7 0 0 1 14 0v8.5a1.7 1.7 0 0 1-3.4 0 1.5 1.5 0 0 0-3-.5v1.5a1.6 1.6 0 0 1-3.2 0V16a1 1 0 0 0-2 0v3a1.2 1.2 0 0 1-2.4 0z"
    />
    <path className="l-cut" d="m9.7 7 4.6 4.6M14.3 7l-4.6 4.6" />
  </>
)
export const Share = icon(
  'Share',
  <>
    <path d="M6 12 17.5 5.5M6 12l11.5 6.5" />
    <circle className="i-ink" cx="6" cy="12" r="4" />
    <circle className="i-red" cx="18" cy="5.3" r="3.8" />
    <circle className="i-yellow" cx="18" cy="18.7" r="3.8" />
  </>
)
export const Link = icon(
  'Link',
  <>
    <path
      className="l-red"
      d="m11 6.5 2-1.9a4.6 4.6 0 0 1 6.5 6.5l-2 1.9M13 17.5l-2 1.9a4.6 4.6 0 0 1-6.5-6.5l2-1.9"
    />
    <path d="m9.5 14.5 5-5" />
  </>
)
export const Print = icon(
  'Print',
  <>
    <rect className="i-blue" x="6" y="1.5" width="12" height="9" rx="2.5" />
    <rect className="i-ink" x="1.5" y="7.5" width="21" height="10.5" rx="3.5" />
    <rect className="i-yellow" x="6" y="13.5" width="12" height="9" rx="2.5" />
  </>
)
export const External = icon(
  'External',
  <>
    <path className="i-blue" d="M6 5h5v8h6v2a5 5 0 0 1-5 5H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z" />
    <path d="M14 3.5h6.5V10M20 4l-8.5 8.5" />
  </>
)
export const More = icon(
  'More',
  <>
    <circle className="i-red" cx="4.5" cy="12" r="2.9" />
    <circle className="i-ink" cx="12" cy="12" r="2.9" />
    <circle className="i-blue" cx="19.5" cy="12" r="2.9" />
  </>
)
export const ChevronDown = icon('ChevronDown', <path d="m5.5 9 6.5 6.5L18.5 9" strokeWidth="4" />)
export const ChevronRight = icon('ChevronRight', <path d="m9 5.5 6.5 6.5L9 18.5" strokeWidth="4" />)
export const ArrowLeft = icon('ArrowLeft', <path d="M20 12H5M11 5.5 4.5 12l6.5 6.5" strokeWidth="3.6" />)
export const Menu = icon(
  'Menu',
  <>
    <path d="M4 6h16" strokeWidth="3.6" />
    <path className="l-red" d="M4 12h16" strokeWidth="3.6" />
    <path d="M4 18h16" strokeWidth="3.6" />
  </>
)
export const Sun = icon(
  'Sun',
  <>
    <path
      className="l-yellow"
      d="M12 1.8v2M12 20.2v2M1.8 12h2M20.2 12h2M4.8 4.8l1.4 1.4M17.8 17.8l1.4 1.4M19.2 4.8l-1.4 1.4M6.2 17.8l-1.4 1.4"
    />
    <circle className="i-yellow" cx="12" cy="12" r="5.5" />
  </>
)
export const Moon = icon(
  'Moon',
  <>
    <path className="i-ink" d="M10.5 2.5A10 10 0 1 0 21.6 14 8.3 8.3 0 0 1 10.5 2.5Z" />
    <circle className="i-yellow" cx="17.5" cy="6" r="2.2" />
  </>
)
export const System = icon(
  'System',
  <>
    <path className="i-ink" d="M10 16h4v3h2a1.5 1.5 0 0 1 0 3H8a1.5 1.5 0 0 1 0-3h2z" />
    <rect className="i-ink" x="1.5" y="2.5" width="21" height="15" rx="4.5" />
    <rect className="i-blue" x="4.8" y="5.8" width="14.4" height="8.4" rx="2" />
  </>
)
export const User = icon(
  'User',
  <>
    <path
      className="i-red"
      d="M2.5 20a8 8 0 0 1 8-7h3a8 8 0 0 1 8 7 2.2 2.2 0 0 1-2.2 2.5H4.7A2.2 2.2 0 0 1 2.5 20Z"
    />
    <circle className="i-ink" cx="12" cy="7" r="5.5" />
  </>
)
export const SignOut = icon(
  'SignOut',
  <>
    <path className="i-yellow" d="M5.5 2H13v20H5.5A3.5 3.5 0 0 1 2 18.5v-13A3.5 3.5 0 0 1 5.5 2Z" />
    <path d="M9 12h12M16.5 7l5 5-5 5" />
  </>
)
export const Eye = icon(
  'Eye',
  <>
    <path
      className="i-blue"
      d="M12 4c5.5 0 9 4 10.5 7a2.2 2.2 0 0 1 0 2c-1.5 3-5 7-10.5 7S3 16 1.5 13a2.2 2.2 0 0 1 0-2C3 8 6.5 4 12 4Z"
    />
    <circle className="i-ink" cx="12" cy="12" r="4.3" />
    <circle className="i-cut" cx="10.7" cy="10.7" r="1.3" />
  </>
)
export const EyeOff = icon(
  'EyeOff',
  <>
    <path className="l-blue" d="M2.5 9.5c2 3.5 5.3 5.5 9.5 5.5s7.5-2 9.5-5.5" />
    <path d="M12 15.5V19M6.3 14l-1.8 3M17.7 14l1.8 3" />
  </>
)
export const Edit = icon(
  'Edit',
  <>
    <path className="i-yellow" d="m13.5 5.5 5 5L8.7 20.3 2.9 21.7a.7.7 0 0 1-.8-.8l1.4-5.6z" />
    <path className="i-ink" d="m15.3 3.7 1-1a3.5 3.5 0 0 1 5 5l-1 1z" />
  </>
)
export const Trash = icon(
  'Trash',
  <>
    <path className="i-red" d="M4 8.5h16l-1.2 11A3.4 3.4 0 0 1 15.4 22.5H8.6a3.4 3.4 0 0 1-3.4-3z" />
    <path d="M3.5 5.5h17M9.5 2.8h5" />
    <path className="l-cut" d="M9.8 12.5v5.5M14.2 12.5v5.5" />
  </>
)
export const Filter = icon(
  'Filter',
  <path
    className="i-green"
    d="M3.5 3h17a2 2 0 0 1 1.5 3.3L15 14v5.3a2 2 0 0 1-1 1.7l-2.6 1.4a1.6 1.6 0 0 1-2.4-1.4v-7L2 6.3A2 2 0 0 1 3.5 3Z"
  />
)
export const Command = icon(
  'Command',
  <>
    <rect className="i-ink" x="1.5" y="4" width="21" height="16" rx="5" />
    <path className="l-yellow" strokeWidth="2.2" d="m6.5 9 3 3-3 3" />
    <path className="l-cut" d="M12.5 15h5" />
  </>
)
export const GitHub = icon(
  'GitHub',
  <>
    <path d="M6 6v12M18 7c0 5-4 6-11 6" />
    <circle className="i-red" cx="6" cy="5" r="3.5" />
    <circle className="i-ink" cx="6" cy="19" r="3.5" />
    <circle className="i-blue" cx="18" cy="6" r="3.5" />
  </>
)
export const Warning = icon(
  'Warning',
  <>
    <path
      className="i-yellow"
      d="M9 3.3a3.5 3.5 0 0 1 6 0l7.3 12.9A3.5 3.5 0 0 1 19.3 21.5H4.7a3.5 3.5 0 0 1-3-5.3z"
    />
    <path d="M12 8.5V13M12 17v.1" />
  </>
)
export const Info = icon(
  'Info',
  <>
    <circle className="i-blue" cx="12" cy="12" r="10.5" />
    <path d="M12 11.5V17M12 7.2v.1" />
  </>
)
export const Lock = icon(
  'Lock',
  <>
    <path d="M7 11V8a5 5 0 0 1 10 0v3" />
    <rect className="i-green" x="3" y="10" width="18" height="12.5" rx="4.5" />
    <path className="l-cut" d="M12 14.7v3" />
  </>
)
