import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const columns = "id, query, endpoint, github_status, response, error, created_at";
const createTable = `
  CREATE TABLE IF NOT EXISTS github_requests (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    query TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    github_status INTEGER,
    response JSONB,
    error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`;

async function openDatabase() {
  if (process.env.VERCEL && !process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required on Vercel");
  }

  const db = process.env.DATABASE_URL
    ? new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 5000 })
    : new PGlite(join(process.cwd(), ".data"));

  try {
    if (db instanceof pg.Pool) {
      // The lock serializes schema creation across Vercel instances.
      await db.query("SELECT pg_advisory_xact_lock(37015, 1); " + createTable);
    } else {
      await db.query(createTable);
    }
    return db;
  } catch (error) {
    if (db instanceof pg.Pool) await db.end();
    else await db.close();
    throw error;
  }
}

function database() {
  globalThis.githubRequestsDatabase ??= openDatabase().catch((error) => {
    delete globalThis.githubRequestsDatabase;
    throw error;
  });
  return globalThis.githubRequestsDatabase;
}

export async function saveRequest({ query, endpoint, githubStatus, response, error }) {
  const db = await database();
  const result = await db.query(
    `INSERT INTO github_requests (query, endpoint, github_status, response, error)
     VALUES ($1, $2, $3, $4::jsonb, $5) RETURNING ${columns}`,
    [query, endpoint, githubStatus, response === null ? null : JSON.stringify(response), error],
  );
  return result.rows[0];
}

export async function listRequests() {
  const db = await database();
  const result = await db.query(
    `SELECT ${columns} FROM github_requests ORDER BY id DESC LIMIT 10`,
  );
  return result.rows;
}
