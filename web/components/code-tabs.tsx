'use client'

import { useState } from 'react'
import { CopyButton, Segmented } from './ui'

/** The same program in several languages. */
export function CodeTabs({ samples }: { samples: { id: string; label: string; code: string }[] }) {
  const [id, setId] = useState(samples[0]?.id ?? '')
  const code = samples.find((s) => s.id === id)?.code ?? ''
  return (
    <figure className="code code-tabs">
      <figcaption>
        <Segmented
          legend="Language"
          name="language"
          value={id}
          onChange={setId}
          options={samples.map((s) => ({ value: s.id, label: s.label }))}
        />
        <CopyButton value={code} />
      </figcaption>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling area must be reachable by keyboard */}
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  )
}
