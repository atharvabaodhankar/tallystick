'use client'

import { type ReactNode, useId, useState } from 'react'
import { Upload } from './icons'

/** A file picker that also accepts drops. The input is real, so it works by keyboard. */
export function Drop({
  onFiles,
  multiple = false,
  title,
  children,
}: {
  onFiles: (files: File[]) => void
  multiple?: boolean
  title: string
  children?: ReactNode
}) {
  const [over, setOver] = useState(false)
  const id = useId()
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: dropping is an extra; the file input inside does the same job
    <div
      className={`drop ${over ? 'drop-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const files = [...e.dataTransfer.files]
        if (files.length) onFiles(multiple ? files : files.slice(0, 1))
      }}
    >
      <Upload size={40} />
      <input
        id={id}
        type="file"
        multiple={multiple}
        aria-describedby={`${id}-note`}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = '' // choosing the same file again should still work
          if (files.length) onFiles(files)
        }}
      />
      <label htmlFor={id}>{title}</label>
      <p id={`${id}-note`}>
        <span className="drop-hint">or drop {multiple ? 'them' : 'it'} here. </span>
        Your files stay on this device. We never get a copy.
      </p>
      {children}
    </div>
  )
}
