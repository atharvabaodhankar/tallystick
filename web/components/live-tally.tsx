'use client'

import { useEffect, useState } from 'react'
import { sha256 } from '@/lib/hash'
import { mismatches, Tally } from './tally'

/** The product in one gesture: change a character and the halves stop fitting. */
export function LiveTally({ original, originalHash }: { original: string; originalHash: string }) {
  const [text, setText] = useState(original)
  const [hash, setHash] = useState(originalHash)
  useEffect(() => {
    let current = true
    sha256(text).then((h) => current && setHash(h))
    return () => {
      current = false
    }
  }, [text])
  const same = hash === originalHash
  return (
    <div className="live">
      <div className="live-copy">
        <div className="field">
          <label htmlFor="live-text">Your copy. Try changing one character.</label>
          <textarea
            id="live-text"
            rows={2}
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
      </div>
      <Tally hash={hash} against={originalHash} state={same ? 'joined' : 'apart'} />
      <div className="live-foot">
        <p role="status">
          <strong>{same ? 'The halves fit.' : 'The halves don’t fit.'}</strong>{' '}
          {same
            ? 'This is exactly what was recorded.'
            : `${mismatches(hash, originalHash)} of 32 notches differ, so this copy was changed.`}
        </p>
        {!same && (
          <button type="button" className="button" onClick={() => setText(original)}>
            Put it back
          </button>
        )}
      </div>
    </div>
  )
}
