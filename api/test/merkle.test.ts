import assert from 'node:assert/strict'
import { test } from 'node:test'
import { concat, type Hex, keccak256, toHex } from 'viem'
import { buildTree } from '../src/merkle.js'

const hash = (i: number) => keccak256(toHex(i))

function climb(value: Hex, path: Hex[]) {
  return path.reduce(
    (node, other) => keccak256(concat(['0x01', ...(node < other ? [node, other] : [other, node])])),
    keccak256(concat(['0x00', value]))
  )
}

test('every path leads to the root, for even and odd sizes', () => {
  for (const size of [1, 2, 3, 5, 8, 13, 100]) {
    const hashes = Array.from({ length: size }, (_, i) => hash(i))
    const { root, paths } = buildTree(hashes)
    hashes.forEach((h, i) => {
      assert.equal(climb(h, paths[i] as Hex[]), root, `size ${size}, leaf ${i}`)
    })
  }
})

test('a path does not work for another hash', () => {
  const { root, paths } = buildTree([hash(1), hash(2), hash(3)])
  assert.notEqual(climb(hash(9), paths[0] as Hex[]), root)
})

test('refuses an empty batch', () => {
  assert.throws(() => buildTree([]))
})
