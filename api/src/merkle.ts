import { concat, type Hex, keccak256 } from 'viem'

// Must match AnchorRegistry.verify
const leaf = (hash: Hex) => keccak256(concat(['0x00', hash]))
const node = (a: Hex, b: Hex) => keccak256(concat(a < b ? ['0x01', a, b] : ['0x01', b, a]))

export function buildTree(hashes: Hex[]): { root: Hex; paths: Hex[][] } {
  if (hashes.length === 0) throw new Error('Cannot build a tree with no hashes')

  const paths: Hex[][] = hashes.map(() => [])
  let level = hashes.map(leaf)
  let positions = hashes.map((_, i) => i)

  while (level.length > 1) {
    positions = positions.map((position, i) => {
      const sibling = level[position ^ 1]
      if (sibling) paths[i]?.push(sibling)
      return position >> 1
    })
    const next: Hex[] = []
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i] as Hex
      const right = level[i + 1]
      next.push(right ? node(left, right) : left) // an odd node moves up unchanged
    }
    level = next
  }
  return { root: level[0] as Hex, paths }
}
