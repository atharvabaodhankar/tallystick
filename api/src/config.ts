import { z } from 'zod'

const hex = (length: number) => z.string().regex(new RegExp(`^0x[0-9a-fA-F]{${length}}$`))

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  SUPABASE_URL: z.url().transform((v) => v.replace(/\/$/, '')),
  CHAIN_ID: z.coerce.number().refine((id) => [137, 8453, 84532, 31337].includes(id), 'Unsupported chain'),
  RPC_URL: z.url(),
  CONTRACT_ADDRESS: hex(40).transform((v) => v as `0x${string}`),
  PRIVATE_KEY: hex(64).transform((v) => v as `0x${string}`),
  ANCHOR_SECRET: z.string().min(24),
  ANCHOR_QUEUE: z
    .string()
    .regex(/^projects\/[^/]+\/locations\/[^/]+\/queues\/[^/]+$/)
    .optional(),
  ANCHOR_URL: z.url().optional(),
  BATCH_SECONDS: z.coerce.number().positive().default(300),
  CONFIRMATIONS: z.coerce.number().int().positive().default(2),
  PORT: z.coerce.number().default(4000),
})

export type Config = z.infer<typeof schema>

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env)
  if (!parsed.success) {
    // Names only: values may be secrets
    const names = [...new Set(parsed.error.issues.map((i) => i.path.join('.')))].join(', ')
    throw new Error(`Missing or invalid environment variables: ${names}. See .env.example.`)
  }
  if (!parsed.data.ANCHOR_QUEUE !== !parsed.data.ANCHOR_URL) {
    throw new Error('Set both ANCHOR_QUEUE and ANCHOR_URL, or neither. See .env.example.')
  }
  return parsed.data
}
