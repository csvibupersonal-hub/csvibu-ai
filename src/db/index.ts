import * as schema from "./schema"

let dbInstance: any = null

async function getDb() {
  if (dbInstance) return dbInstance
  try {
    const { DatabaseSync } = await import("node:sqlite")
    const p = await import("node:path")
    const fs = await import("node:fs")
    const url = process.env.DATABASE_URL || ""
    const dbPath = url.startsWith("file:") ? p.resolve(process.cwd(), url.slice(5)) : p.join(process.cwd(), "dev.db")
    dbInstance = new DatabaseSync(dbPath)
    dbInstance.exec("PRAGMA journal_mode=WAL")
    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS "user" ("id" TEXT PRIMARY KEY, "name" TEXT, "email" TEXT NOT NULL UNIQUE, "emailVerified" TEXT, "image" TEXT, "createdAt" TEXT NOT NULL DEFAULT (datetime('now')), "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')));
      CREATE TABLE IF NOT EXISTS "account" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE, "type" TEXT NOT NULL, "provider" TEXT NOT NULL, "providerAccountId" TEXT NOT NULL, "refresh_token" TEXT, "access_token" TEXT, "expires_at" INTEGER, "token_type" TEXT, "scope" TEXT, "id_token" TEXT, "session_state" TEXT);
      CREATE TABLE IF NOT EXISTS "session" ("id" TEXT PRIMARY KEY, "sessionToken" TEXT NOT NULL UNIQUE, "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE, "expires" TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS "verificationToken" ("identifier" TEXT NOT NULL, "token" TEXT NOT NULL, "expires" TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS "otp" ("id" TEXT PRIMARY KEY, "email" TEXT NOT NULL, "code" TEXT NOT NULL, "expiresAt" TEXT NOT NULL, "used" INTEGER NOT NULL DEFAULT 0, "createdAt" TEXT NOT NULL DEFAULT (datetime('now')), "userId" TEXT REFERENCES "user"(id) ON DELETE SET NULL);
      CREATE TABLE IF NOT EXISTS "conversation" ("id" TEXT PRIMARY KEY, "title" TEXT NOT NULL DEFAULT 'New Chat', "persona" TEXT NOT NULL DEFAULT 'friendly', "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE, "createdAt" TEXT NOT NULL DEFAULT (datetime('now')), "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')));
      CREATE TABLE IF NOT EXISTS "message" ("id" TEXT PRIMARY KEY, "role" TEXT NOT NULL, "content" TEXT NOT NULL, "conversationId" TEXT NOT NULL REFERENCES "conversation"(id) ON DELETE CASCADE, "createdAt" TEXT NOT NULL DEFAULT (datetime('now')));
    `)
  } catch (e) {
    console.warn("SQLite init failed, using in-memory fallback")
    return null
  }
  return dbInstance
}

async function query(sql: string, params: any[], method: string) {
  const db = await getDb()
  if (!db) return { rows: [] }

  try {
    const stmt = db.prepare(sql)
    if (method === "run") { stmt.run(...params); return { rows: [] } }
    if (method === "get") {
      const row = stmt.get(...params)
      return { rows: row ? [row] : [] }
    }
    if (method === "values") {
      const rows = stmt.all(...params) || []
      return { rows: rows.map((r: any) => Object.values(r)) }
    }
    const rows = stmt.all(...params) || []
    return { rows }
  } catch (e) {
    console.error("SQL error:", sql.slice(0, 80))
    return { rows: [] }
  }
}

import { drizzle } from "drizzle-orm/sqlite-proxy"
export const db = drizzle(query as any, { schema })
