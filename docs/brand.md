# Brand

**The idea.** A tally stick was split in two, and only the matching halves fit. Ours is a twin ice pop: you
_freeze_ a file, both halves have the same flavors, and a changed copy _melts_. The idea explains the product,
so use it for that and not as decoration.

## Colors

Named after flavors and defined in `web/app/styles/base.css`.

| Name      | Light     | Used for                                                |
| --------- | --------- | ------------------------------------------------------- |
| Blueberry | `#1B1464` | Text, dark areas, the ground in dark mode (`#120D3B`)   |
| Cherry    | `#D9184A` | The main button and the closing area. White text only   |
| Mango     | `#FFC247` | Highlights. "Freezing" uses the soft version, `#FFE1A1` |
| Mint      | `#A9F0D8` | "Frozen" and good news                                  |
| Ice       | `#BFE8FF` | The sky behind the pops                                 |
| Lychee    | `#FFC9D7` | Soft accents                                            |

Areas with the `paint` class look the same in both themes and carry blueberry text. No gradients.

## Type

Bagel Fat One for headings, Figtree for everything else (file names too, even as a page title), DM Mono for codes. The wordmark is outlined.

## Icons

Drawn by hand on a 24-unit grid, in `web/components/icons.tsx`.

- Plump solid shapes and 3-unit round strokes. Nothing thin, nothing sharp.
- Two tones: one part follows the text color, one part is a flavor. The accent marks the part that matters.
- Keep the familiar picture. Search is a magnifier; people should not have to learn our icons.
- Status icons are ice pops: waiting, frozen, melted.
- On filled buttons every icon turns one color.
- `GitHub` is a neutral branch symbol, not GitHub's mark.

Check a new icon at 16, 22 and 52 px in both themes, next to its neighbours.

## Words

Write for someone who has never heard of a blockchain.

| Say                     | Not                          |
| ----------------------- | ---------------------------- |
| Freeze, frozen          | Anchor, record, on chain     |
| Fingerprint, short code | Hash, SHA-256                |
| Blockchain              | Ledger, network, transaction |
| My files                | Records                      |

Say "blockchain" openly: people should know what they are using and that we do the hard part for them.
Explain it as a public book the first time. Developer pages use the normal technical terms. Never
promise more than a proof shows: that a file existed by a date and has not changed since. It does not show
who made it or that it is true.

Tallystick is a working name. Check for existing trademarks before launch.
