import { createPublicClient, createWalletClient, type Hex, http } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { base, baseSepolia, foundry, polygon } from 'viem/chains'
import { abi, bytecode } from '../src/contract.js'

const chain = [polygon, base, baseSepolia, foundry].find((c) => c.id === Number(process.env.CHAIN_ID))
if (!chain || !process.env.PRIVATE_KEY || !process.env.RPC_URL) {
  throw new Error('Set CHAIN_ID, RPC_URL and PRIVATE_KEY first. See .env.example.')
}
const account = privateKeyToAccount(process.env.PRIVATE_KEY as Hex)
const transport = http(process.env.RPC_URL)
const hash = await createWalletClient({ account, chain, transport }).deployContract({ abi, bytecode })
const receipt = await createPublicClient({ chain, transport }).waitForTransactionReceipt({ hash })
if (receipt.status !== 'success') throw new Error(`Deployment ${hash} reverted`)
console.log(`Deployed to ${chain.name} from ${account.address}`)
console.log(`CONTRACT_ADDRESS=${receipt.contractAddress}`)
