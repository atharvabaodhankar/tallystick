'use client'

import { useEffect, useState } from 'react'
import { sha256 } from '@/lib/hash'
import { Pop } from './pop'

/** The product in one gesture: change a character and your half melts. Uses real fingerprints. */
export function MeltDemo({ original, originalHash }: { original: string; originalHash: string }) {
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
    <div className="melt">
      <div>
        <h2>Change one letter and it melts</h2>
        <p className="melt-lead">
          This is an invoice we froze. The colors are made from its words. Edit the text and watch your half
          stop matching.
        </p>
        <div className="field">
          <label htmlFor="melt-text">Edit this invoice</label>
          <textarea
            id="melt-text"
            rows={3}
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className="melt-foot">
          <p role="status">
            {same ? 'Still frozen. This is the original.' : 'It melted. This isn’t the original anymore.'}
          </p>
          {!same && (
            <button type="button" className="button" onClick={() => setText(original)}>
              Undo my change
            </button>
          )}
        </div>
      </div>
      <Pop hash={hash} against={originalHash} state={same ? 'joined' : 'apart'} />
    </div>
  )
}
