import { Pool } from 'pg';
import { fileDbQuery } from './file-db';

// Prevent multiple pools in development due to hot reloading
const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
};

export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    // Add ssl configuration if needed (for hosted DBs like Supabase or Neon)
    ssl: process.env.DATABASE_URL?.includes('localhost')
      ? false
      : { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool;
}

let useFileDbFallback = false;

export async function query<T = any>(text: string, params?: any[]) {
  if (useFileDbFallback) {
    return (await fileDbQuery(text, params)) as any;
  }

  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'production') {
      console.log('Executed query', { text, duration, rows: res.rowCount });
    }
    return res;
  } catch (error: any) {
    console.warn(
      `[DB Fallback] PostgreSQL query error (${error.code || error.message}). Switching seamlessly to sample JSON database (data/sample-db.json)...`
    );
    useFileDbFallback = true;
    return (await fileDbQuery(text, params)) as any;
  }
}

// Helper to run operations in a transaction
export async function transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
  if (useFileDbFallback) {
    const fileClient = {
      query: async (t: string, p?: any[]) => fileDbQuery(t, p),
    };
    return await callback(fileClient);
  }

  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.warn(
      `[DB Fallback] PostgreSQL connection failed during transaction (${error.code || error.message}). Switching seamlessly to sample JSON database (data/sample-db.json)...`
    );
    useFileDbFallback = true;
    const fileClient = {
      query: async (t: string, p?: any[]) => fileDbQuery(t, p),
    };
    return await callback(fileClient);
  }
}

