import { type Address, createPublicClient, createWalletClient, type Hex, http } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { base, baseSepolia, foundry, polygon } from 'viem/chains'
import type { Config } from './config.js'
import { abi } from './contract.js'

const chains = {
  [polygon.id]: polygon,
  [baseSepolia.id]: baseSepolia,
  [base.id]: base,
  [foundry.id]: { ...foundry, name: 'Local test network' },
}

export function network(chainId: number, txHash?: string | null) {
  const chain = chains[chainId as keyof typeof chains]
  const explorer = chain?.blockExplorers?.default.url
  return {
    chainId,
    name: chain?.name ?? `Chain ${chainId}`,
    testnet: chainId !== polygon.id && chainId !== base.id,
    txUrl: explorer && txHash ? `${explorer}/tx/${txHash}` : null,
  }
}

export function createChain(
  config: Pick<Config, 'CHAIN_ID' | 'RPC_URL' | 'CONTRACT_ADDRESS' | 'PRIVATE_KEY' | 'CONFIRMATIONS'>
) {
  const chain = chains[config.CHAIN_ID as keyof typeof chains]
  const transport = http(config.RPC_URL)
  const client = createPublicClient({ chain, transport })
  const wallet = createWalletClient({ chain, transport, account: privateKeyToAccount(config.PRIVATE_KEY) })
  const contract = { address: config.CONTRACT_ADDRESS, abi }

  async function getAnchor(root: Hex) {
    const [timestamp, blockNumber] = await client.readContract({
      ...contract,
      functionName: 'anchors',
      args: [root],
    })
    return timestamp === 0n ? null : { timestamp, blockNumber }
  }

  return {
    chainId: config.CHAIN_ID,
    contract: config.CONTRACT_ADDRESS.toLowerCase() as Address,

    /** Safe to repeat: a root that is already on chain is looked up, never sent twice. */
    async anchor(root: Hex) {
      if (!(await getAnchor(root))) {
        const hash = await wallet.writeContract({ ...contract, functionName: 'anchor', args: [root] })
        const receipt = await client.waitForTransactionReceipt({
          hash,
          confirmations: config.CONFIRMATIONS,
          timeout: 90_000,
        })
        if (receipt.status !== 'success') throw new Error(`Anchor transaction ${hash} reverted`)
      }
      const anchored = await getAnchor(root)
      if (!anchored) throw new Error(`Root ${root} is not visible on chain yet`)

      const [event] = await client.getContractEvents({
        ...contract,
        eventName: 'Anchored',
        args: { root },
        fromBlock: anchored.blockNumber,
        toBlock: anchored.blockNumber,
      })
      return {
        txHash: event?.transactionHash ?? null,
        blockNumber: anchored.blockNumber,
        anchoredAt: new Date(Number(anchored.timestamp) * 1000),
      }
    },

    /** Asks the contract itself, so a wrong or edited database can't produce a false "verified". */
    async verify(address: Address, hash: Hex, path: Hex[]) {
      const timestamp = await client.readContract({
        address,
        abi,
        functionName: 'verify',
        args: [hash, path],
      })
      return timestamp === 0n ? null : new Date(Number(timestamp) * 1000)
    },
  }
}

export type Chain = ReturnType<typeof createChain>
