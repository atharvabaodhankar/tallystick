export type Network = { chainId: number; name: string; testnet: boolean; txUrl: string | null }

export type SharedRecord = {
  id: string
  hash: string
  label: string | null
  status: 'pending' | 'anchored'
  shared: boolean
  createdAt: string
  anchoredAt: string | null
  network: Network
  proof: { chainId: number; contract: string; path: string[] } | null
}
export type ProofRecord = SharedRecord & { source: string }

export type Me = { name: string | null; email: string | null; network: Network }
export type ApiKey = {
  id: string
  name: string
  prefix: string
  createdAt: string
  lastUsedAt: string | null
  revokedAt: string | null
}
export type Stats = {
  total: number
  anchored: number
  pending: number
  oldestPendingAt: string | null
  batchSeconds: number
  last30Days: { date: string; count: number }[]
}
export type VerifyResult = {
  status: 'verified' | 'pending' | 'not_found'
  anchoredAt: string | null
  network: Network
}
