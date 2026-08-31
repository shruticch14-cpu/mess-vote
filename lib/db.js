import { Pool } from "pg";

// One shared connection pool for the whole app (reused across requests)
const globalForPg = globalThis;

export const pool =
  globalForPg.pgPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

// Small helper: run a SQL query with parameters, get rows back
export async function query(text, params) {
  const result = await pool.query(text, params);
  return result.rows;
}

export function newId() {
  return crypto.randomUUID();
}
