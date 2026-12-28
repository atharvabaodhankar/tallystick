import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import pg from 'pg'
import { createPublicClient, createWalletClient, http } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { foundry } from 'viem/chains'
import { createChain } from '../src/chain.js'
import { abi, bytecode } from '../src/contract.js'

// anvil's published first dev account. It holds nothing on any real network.
const PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'

/** A fresh local chain with the contract deployed, and an emptied database. */
export async function startLocal({ port, databaseUrl }: { port: number; databaseUrl: string }) {
  if (!/@(localhost|127\.0\.0\.1|postgres)[:/]/.test(databaseUrl)) {
    throw new Error('Refusing to empty a database that is not on this machine.')
  }
  const rpc = `http://127.0.0.1:${port}`
  const transport = http(rpc, { retryCount: 0 })
  const client = createPublicClient({ chain: foundry, transport, pollingInterval: 50 })
  const taken = await client.getChainId().then(
    () => true,
    () => false
  )
  if (taken) throw new Error(`Port ${port} is already in use by another local chain. Stop it first.`)

  const anvil = spawn(
    process.execPath,
    [createRequire(import.meta.url).resolve('@foundry-rs/anvil/bin.mjs'), '--port', String(port), '--silent'],
    { stdio: 'ignore', detached: true } // own process group, so its child is stopped with it
  )
  const stopChain = () => {
    try {
      if (anvil.pid) process.kill(-anvil.pid)
    } catch {
      // already gone
    }
  }
  process.on('exit', stopChain)

  for (let i = 0; ; i++) {
    try {
      await client.getChainId()
      break
    } catch (err) {
      if (i > 100) throw err
      await new Promise((r) => setTimeout(r, 100))
    }
  }
  const wallet = createWalletClient({ chain: foundry, transport, account: privateKeyToAccount(PRIVATE_KEY) })
  const receipt = await client.waitForTransactionReceipt({
    hash: await wallet.deployContract({ abi, bytecode }),
  })
  const contract = receipt.contractAddress as `0x${string}`

  const db = new pg.Pool({ connectionString: databaseUrl })
  await db.query('drop table if exists records, batches, api_keys, accounts, anchor_lock')
  await db.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'))

  const chain = createChain({
    CHAIN_ID: foundry.id,
    RPC_URL: rpc,
    CONTRACT_ADDRESS: contract,
    PRIVATE_KEY,
    CONFIRMATIONS: 1,
  })
  return { db, chain, client, wallet, contract, stopChain }
}
