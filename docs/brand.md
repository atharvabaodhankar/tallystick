# Brand: logo and icons

A tally stick was split in two, and the halves only fit if nobody changed the notches. That gives
us two ideas to draw with: **the split** (things are made of parts with a clean gap between them)
and **square cuts** (lines end the way a saw leaves them).

## Logo

The upper half is a T, in the text or plum color. The lower half, in brass, only fits because the T's shoulders
are uneven. Use `<LogoMark>` on its own at small sizes and `<Logo>` where the name is needed.

- `color` sets the upper half and the wordmark. The lower half reads `--brass`, so set that token.
- Keep at least a quarter of the mark's height clear around it. Smallest size: 16 px.
- In one color, both halves take the same color; the gap still carries the shape.
- Don't close the gap, even up the shoulders, tilt it, or put a shadow or gradient on it.

The wordmark is Schibsted Grotesk at weight 640, tightened and outlined.

## Icons

| Rule              | Value                                                             |
| ----------------- | ----------------------------------------------------------------- |
| Grid              | 20 × 20, artwork about 14.5–16 units across                       |
| Stroke            | 1.5 units; 1.75 at 16 px and below so small icons don't look thin |
| Ends and joins    | Square ends, sharp joins                                          |
| Outer corners     | 1.5 radius (1.25 on small panels)                                 |
| Gap between parts | About 1–2 units: lens and handle, lid and bin, head and shoulders |
| Solid fill        | Only for small pieces: the file's corner, dots                    |

- Keep the familiar picture. Search is a magnifier and settings is a gear; our style is in how they
  are cut, not in new metaphors people have to learn.
- Status icons share a family. Verify is a frame closing on a check. Mismatch is the same frame
  slipped sideways with a cross. On chain is the two halves joined, as in the logo.
- Break the gap rule when it changes the meaning. The lock is joined, because a gap looked unlocked.
- Icons sit next to a word. Where one stands alone, name its button, or pass `title`.
- `GitHub` is a neutral branch symbol, not GitHub's mark.

To add one, draw it on the grid, then check it at 16, 20 and 24 px in both themes beside its
neighbours. If it needs a caption to be understood, redraw it.

## What we took from others

- [GitHub, The making of Octicons](https://github.blog/news-insights/the-making-of-octicons/): draw
  for the exact sizes you ship, and keep edges on the grid.
- [Google, Material Symbols](https://developers.google.com/fonts/docs/material_symbols): adjust
  stroke weight as size changes, so icons look equally heavy.
- [Elastic, Redesigning product logos and icons](https://www.elastic.co/blog/redesigning-product-logos-and-icons-while-building-a-design-hierarchy-at-elastic):
  icons can be plain because they explain; the logo should be the memorable part. Keep negative
  space consistent.
- [Figma, The making of a product icon](https://www.figma.com/blog/the-making-of-a-product-icon):
  judge an icon against the whole set, and drop it if its lines blur when small.

Tallystick is a working name. Check for existing trademarks before launch.
