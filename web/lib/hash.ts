export const MAX_FILE_BYTES = 500 * 1024 * 1024

export async function sha256(data: BufferSource | string): Promise<string> {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return `0x${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')}`
}

/** Hashes in the browser. The browser's hasher needs the whole file in memory, hence the size limit. */
export async function hashFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES)
    throw new Error(`${file.name} is over 500 MB, which is too large to read here.`)
  let data: ArrayBuffer
  try {
    data = await file.arrayBuffer()
  } catch {
    throw new Error(`${file.name} could not be read. If it is a folder, choose the files inside it.`)
  }
  return sha256(data)
}

export const shortHash = (hash: string) => `${hash.slice(0, 10)}…${hash.slice(-6)}`
export const nameOf = (r: { label: string | null; hash: string }) => r.label ?? shortHash(r.hash)
