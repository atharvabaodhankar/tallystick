import 'server-only'

function read(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set. See web/.env.example.`)
  return value.replace(/\/$/, '')
}

// Read when used, not at import, so `next build` works without secrets
export const env = {
  get apiUrl() {
    return read('NEXT_PUBLIC_API_URL')
  },
  /** The API's addresses in the order to try them. The backup is optional. */
  get apiUrls() {
    return process.env.NEXT_PUBLIC_API_BACKUP_URL
      ? [this.apiUrl, read('NEXT_PUBLIC_API_BACKUP_URL')]
      : [this.apiUrl]
  },
  get siteUrl() {
    return read('NEXT_PUBLIC_SITE_URL')
  },
  get supabaseUrl() {
    return read('NEXT_PUBLIC_SUPABASE_URL')
  },
  get supabaseKey() {
    return read('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')
  },
}
