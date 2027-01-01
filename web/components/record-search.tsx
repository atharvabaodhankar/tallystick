'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { Search } from './icons'

export function RecordSearch({ q }: { q: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const [value, setValue] = useState(q)
  const [pending, start] = useTransition()
  const sent = useRef(q)

  // Follow the URL when it changes elsewhere, such as "Clear search" or the back button
  useEffect(() => {
    if (q !== sent.current) {
      sent.current = q
      setValue(q)
    }
  }, [q])

  useEffect(() => {
    const next = value.trim()
    if (next === sent.current) return
    const timer = setTimeout(() => {
      sent.current = next
      const query = new URLSearchParams(params)
      for (const name of ['before', 'added']) query.delete(name)
      if (next) query.set('q', next)
      else query.delete('q')
      start(() => router.replace(`/app/records?${query}`))
    }, 250)
    return () => clearTimeout(timer)
  }, [value, params, router])

  return (
    <search className="search" aria-busy={pending}>
      <Search size={16} />
      <input
        id="record-search"
        type="search"
        aria-label="Search my files"
        placeholder="Search by name"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </search>
  )
}
