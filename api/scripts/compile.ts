// Compiles the contract into src/contract.ts. With --check, fails if that file is out of date.
import { readFileSync, writeFileSync } from 'node:fs'
// @ts-expect-error solc ships no types
import solc from 'solc'

const root = new URL('../../', import.meta.url)
const content = readFileSync(new URL('contracts/AnchorRegistry.sol', root), 'utf8')
const output = JSON.parse(
  solc.compile(
    JSON.stringify({
      language: 'Solidity',
      sources: { 'AnchorRegistry.sol': { content } },
      settings: {
        optimizer: { enabled: true, runs: 200 },
        outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
      },
    })
  )
)
if (output.errors?.length) {
  for (const e of output.errors) console.error(e.formattedMessage)
  process.exit(1)
}
const { abi, evm } = output.contracts['AnchorRegistry.sol'].AnchorRegistry
const file = new URL('api/src/contract.ts', root)
const source = `// Generated from contracts/AnchorRegistry.sol by \`npm run compile -w api\`. Do not edit.
export const abi = ${JSON.stringify(abi)} as const
export const bytecode = '0x${evm.bytecode.object}' as const
`
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== source) {
    console.error('api/src/contract.ts is out of date. Run: npm run compile -w api')
    process.exit(1)
  }
} else writeFileSync(file, source)
