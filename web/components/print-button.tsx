'use client'

import { Print } from './icons'

export function PrintButton() {
  return (
    <button type="button" className="button" onClick={() => window.print()}>
      <Print /> Print or save as PDF
    </button>
  )
}
