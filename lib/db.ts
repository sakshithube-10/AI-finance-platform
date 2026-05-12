import { neon, NeonQueryFunction } from '@neondatabase/serverless'

let sql: NeonQueryFunction<false, false>
let dbConnected = false

try {
  if (process.env.DATABASE_URL) {
    sql = neon(process.env.DATABASE_URL)
    dbConnected = true
  } else {
    // Create a mock SQL function that returns empty arrays when DB is not configured
    sql = (async () => []) as unknown as NeonQueryFunction<false, false>
  }
} catch {
  sql = (async () => []) as unknown as NeonQueryFunction<false, false>
}

export { sql }

export function isDatabaseConnected(): boolean {
  return dbConnected && !!process.env.DATABASE_URL
}

// Safe SQL wrapper that handles connection errors gracefully
export async function safeSql<T>(query: Promise<T[]>): Promise<T[]> {
  if (!isDatabaseConnected()) return []
  try {
    return await query
  } catch (error) {
    console.error('Database query error:', error)
    return []
  }
}
