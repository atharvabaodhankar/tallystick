import type { ReactNode } from 'react'

// Drawn for Tallystick on a 20-unit grid. The rules are in docs/brand.md.

export type IconProps = { size?: number; className?: string; title?: string }

function icon(name: string, art: ReactNode) {
  function Icon({ size = 20, className, title }: IconProps) {
    return (
      // biome-ignore lint/a11y/noSvgWithoutTitle: decorative icons are aria-hidden, others get a title
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={size <= 16 ? 1.75 : 1.5} // keeps small icons from looking thin
        strokeMiterlimit={10}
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

const line = (d: string) => <path d={d} />
const solid = (d: string) => <path d={d} fill="currentColor" stroke="none" />

// Navigation
export const Overview = icon(
  'Overview',
  <>
    <rect x="2.75" y="2.75" width="5.75" height="8" rx="1.25" />
    <rect x="2.75" y="13.25" width="5.75" height="4" rx="1.25" />
    <rect x="11.5" y="2.75" width="5.75" height="4" rx="1.25" />
    <rect x="11.5" y="9.25" width="5.75" height="8" rx="1.25" />
  </>
)
export const Records = icon('Records', line('M2 4.75h9M13 4.75h5M2 10h4M8 10h10M2 15.25h11.5M15.5 15.25H18'))
export const Key = icon(
  'Key',
  <>
    <circle cx="6.5" cy="13.5" r="3.75" />
    {line('M10.6 9.4 17.5 2.5M12.2 7.8l2.75 2.75M15 5l2.5 2.5')}
  </>
)
export const Settings = icon(
  'Settings',
  <>
    {line(
      'M7.90 4.49L8.25 2.19L11.75 2.19L12.10 4.49A5.9 5.9 0 0 1 13.72 5.42L15.89 4.58L17.64 7.61L15.82 9.06A5.9 5.9 0 0 1 15.82 10.94L17.64 12.39L15.89 15.42L13.72 14.58A5.9 5.9 0 0 1 12.10 15.51L11.75 17.81L8.25 17.81L7.90 15.51A5.9 5.9 0 0 1 6.28 14.58L4.11 15.42L2.36 12.39L4.18 10.94A5.9 5.9 0 0 1 4.18 9.06L2.36 7.61L4.11 4.58L6.28 5.42A5.9 5.9 0 0 1 7.90 4.49Z'
    )}
    <circle cx="10" cy="10" r="2.25" />
  </>
)
export const Verify = icon(
  'Verify',
  line(
    'M2.75 7.75v-3.5a1.5 1.5 0 0 1 1.5-1.5h11.5a1.5 1.5 0 0 1 1.5 1.5v3.5M2.75 12.25v3.5a1.5 1.5 0 0 0 1.5 1.5h11.5a1.5 1.5 0 0 0 1.5-1.5v-3.5M6.25 10.25l2.75 2.75 5-5.5'
  )
)
export const Docs = icon(
  'Docs',
  line(
    'M8.4 5.4C7 4.3 5.1 3.75 2.75 3.75v11c2.35 0 4.25.55 5.65 1.65zM11.6 5.4c1.4-1.1 3.3-1.65 5.65-1.65v11c-2.35 0-4.25.55-5.65 1.65z'
  )
)
export const Search = icon(
  'Search',
  <>
    <circle cx="8.5" cy="8.5" r="5.75" />
    {line('m14.1 14.1 3.6 3.6')}
  </>
)
export const Menu = icon('Menu', line('M2.5 4.75h15M2.5 10h15M2.5 15.25h15'))
export const Command = icon(
  'Command',
  line(
    'M7.25 5v10M12.75 5v10M5 7.25h10M5 12.75h10M7.25 5A2.25 2.25 0 1 0 5 7.25M12.75 5A2.25 2.25 0 1 1 15 7.25M7.25 15A2.25 2.25 0 1 1 5 12.75M12.75 15A2.25 2.25 0 1 0 15 12.75'
  )
)
export const ChevronDown = icon('ChevronDown', line('m4.5 7.25 5.5 5.5 5.5-5.5'))
export const ChevronRight = icon('ChevronRight', line('m7.25 4.5 5.5 5.5-5.5 5.5'))
export const ArrowLeft = icon('ArrowLeft', line('M8.75 4 2.75 10l6 6M3 10h14.5'))
export const External = icon(
  'External',
  line(
    'M8.5 3.75H5.25a1.5 1.5 0 0 0-1.5 1.5v9.5a1.5 1.5 0 0 0 1.5 1.5h9.5a1.5 1.5 0 0 0 1.5-1.5V11.5M11.5 2.75h5.75V8.5M17 3l-7.5 7.5'
  )
)

// Status
export const Check = icon('Check', line('m3.25 10.25 4.5 4.5 9-9.5'))
export const Waiting = icon('Waiting', line('M12.5 3.18A7.25 7.25 0 1 0 16.82 7.5M10 5.5V10l3.25 2.25'))
export const OnChain = icon(
  'OnChain',
  <>
    <rect x="2.75" y="2.75" width="14.5" height="14.5" rx="1.5" />
    {line('M2.75 7.25H7.5v6h5v-3.5h4.75')}
  </>
)
export const Mismatch = icon(
  'Mismatch',
  line(
    'M1.75 7.75v-3.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5v2M5.25 13.75v2a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-3.5M7 7l6 6M13 7l-6 6'
  )
)
export const Warning = icon(
  'Warning',
  <>
    {line(
      'M8.7 3.5 2.2 15a1.5 1.5 0 0 0 1.3 2.25h13A1.5 1.5 0 0 0 17.8 15L11.3 3.5a1.5 1.5 0 0 0-2.6 0ZM10 7.25v4'
    )}
    {solid('M9 12.75h2v2H9z')}
  </>
)
export const Info = icon(
  'Info',
  <>
    <circle cx="10" cy="10" r="7.25" />
    {line('M10 9.25v4.75')}
    {solid('M9 5.75h2v2H9z')}
  </>
)

// Actions
export const Plus = icon('Plus', line('M10 3v14M3 10h14'))
export const Close = icon('Close', line('m4.25 4.25 11.5 11.5M15.75 4.25 4.25 15.75'))
export const Copy = icon(
  'Copy',
  <>
    <rect x="7.25" y="7.25" width="10" height="10" rx="1.5" />
    {line('M5 12.75h-.75a1.5 1.5 0 0 1-1.5-1.5v-7a1.5 1.5 0 0 1 1.5-1.5h7a1.5 1.5 0 0 1 1.5 1.5V5')}
  </>
)
export const Upload = icon(
  'Upload',
  line(
    'M10 13V3.25M5.75 7.25 10 3l4.25 4.25M2.75 12.5v3.25a1.5 1.5 0 0 0 1.5 1.5h11.5a1.5 1.5 0 0 0 1.5-1.5V12.5'
  )
)
export const Download = icon(
  'Download',
  line(
    'M10 2.25V12M5.75 8 10 12.25 14.25 8M2.75 12.5v3.25a1.5 1.5 0 0 0 1.5 1.5h11.5a1.5 1.5 0 0 0 1.5-1.5V12.5'
  )
)
export const Share = icon(
  'Share',
  <>
    <circle cx="14.75" cy="4.75" r="2.25" />
    <circle cx="5" cy="10" r="2.25" />
    <circle cx="14.75" cy="15.25" r="2.25" />
    {line('m8.5 8.1 2.75-1.5M8.5 11.9l2.75 1.5')}
  </>
)
export const Link = icon(
  'Link',
  line('M8 5.75H6.5a4.25 4.25 0 0 0 0 8.5H8M12 5.75h1.5a4.25 4.25 0 0 1 0 8.5H12M6.75 10h6.5')
)
export const Print = icon(
  'Print',
  <>
    {line(
      'M5.75 5.75v-3h8.5v3M4.5 14.25h-.25a1.5 1.5 0 0 1-1.5-1.5v-3.5a1.5 1.5 0 0 1 1.5-1.5h11.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-.25'
    )}
    <rect x="6.5" y="11.75" width="7" height="5.5" />
  </>
)
export const Filter = icon('Filter', line('M2.5 5h15M5.5 10h9M8.25 15h3.5'))
export const More = icon(
  'More',
  solid('M2.75 8.75h2.5v2.5h-2.5zM8.75 8.75h2.5v2.5h-2.5zM14.75 8.75h2.5v2.5h-2.5z')
)
export const Edit = icon('Edit', line('M11.75 4.75 3.9 12.6l-1 4.5 4.5-1 7.85-7.85zM13.75 2.75l3.5 3.5'))
export const Trash = icon(
  'Trash',
  line(
    'M2.5 5.25h15M7.25 5V2.75h5.5V5M4.5 7.75l.6 8.1a1.5 1.5 0 0 0 1.5 1.4h6.8a1.5 1.5 0 0 0 1.5-1.4l.6-8.1M8.25 9v5M11.75 9v5'
  )
)
export const Eye = icon(
  'Eye',
  <>
    {line('M2.2 8.75C4 6.1 6.8 4.75 10 4.75s6 1.35 7.8 4M2.2 11.25c1.8 2.65 4.6 4 7.8 4s6-1.35 7.8-4')}
    <circle cx="10" cy="10" r="2" />
  </>
)
export const EyeOff = icon(
  'EyeOff',
  line('M2.2 7.5c1.8 2.65 4.6 4 7.8 4s6-1.35 7.8-4M10 13v3M5.6 12.1l-1.4 2.6M14.4 12.1l1.4 2.6')
)

// Things
export const File = icon(
  'File',
  <>
    {line('M10.5 2.75H5.25a1.5 1.5 0 0 0-1.5 1.5v11.5a1.5 1.5 0 0 0 1.5 1.5h9.5a1.5 1.5 0 0 0 1.5-1.5V8.5')}
    {solid('M12.25 2 17 6.75h-3.25a1.5 1.5 0 0 1-1.5-1.5z')}
  </>
)
export const Text = icon('Text', line('M3.5 6.25v-2.5h13v2.5M10 3.75v12.5M7.25 16.25h5.5'))
export const User = icon(
  'User',
  <>
    <circle cx="10" cy="6" r="3.25" />
    {line('M3.25 17.75v-.5a4.5 4.5 0 0 1 4.5-4.5h4.5a4.5 4.5 0 0 1 4.5 4.5v.5')}
  </>
)
export const SignOut = icon(
  'SignOut',
  line('M8 2.75H4.75a1.5 1.5 0 0 0-1.5 1.5v11.5a1.5 1.5 0 0 0 1.5 1.5H8M7.25 10H17M13 5.75 17.25 10 13 14.25')
)
export const Lock = icon(
  'Lock',
  <>
    <rect x="3.75" y="10" width="12.5" height="7.25" rx="1.5" />
    {line('M6.25 10V6.5a3.75 3.75 0 0 1 7.5 0V10M10 12.25V15')}
  </>
)
/** A branch between repositories. Deliberately not GitHub's own mark. */
export const GitHub = icon(
  'GitHub',
  <>
    <circle cx="5.25" cy="4.75" r="2.25" />
    <circle cx="5.25" cy="15.25" r="2.25" />
    <circle cx="14.75" cy="4.75" r="2.25" />
    {line('M5.25 8.5v3M14.75 8.5v3.75a3 3 0 0 1-3 3H9')}
  </>
)

// Theme
export const Sun = icon(
  'Sun',
  <>
    <circle cx="10" cy="10" r="3.25" />
    {line(
      'M10 1.75v2.5M10 15.75v2.5M1.75 10h2.5M15.75 10h2.5M4.17 4.17l1.76 1.76M14.07 14.07l1.76 1.76M15.83 4.17l-1.76 1.76M5.93 14.07l-1.76 1.76'
    )}
  </>
)
export const Moon = icon('Moon', line('M8.25 2.9a7.25 7.25 0 1 0 8.85 8.85A5.75 5.75 0 0 1 8.25 2.9Z'))
export const System = icon(
  'System',
  <>
    <rect x="2.75" y="3.25" width="14.5" height="9.75" rx="1.5" />
    {line('M6 16.5h8')}
  </>
)
