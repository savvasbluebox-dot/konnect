import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL!
const client = postgres(connectionString, {
  max: 10,
  max_lifetime: 60,
  idle_timeout: 20,
  prepare: false,
})
export const db = drizzle(client, { schema })
