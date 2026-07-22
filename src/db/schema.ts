import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"

export const users = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified", { mode: "timestamp" }),
  image: text("image"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$default(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$default(() => new Date()).$onUpdate(() => new Date()),
})

export const accounts = sqliteTable("account", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("providerAccountId").notNull(),
  refreshToken: text("refresh_token"),
  accessToken: text("access_token"),
  expiresAt: integer("expires_at"),
  tokenType: text("token_type"),
  scope: text("scope"),
  idToken: text("id_token"),
  sessionState: text("session_state"),
})

export const sessions = sqliteTable("session", {
  id: text("id").primaryKey(),
  sessionToken: text("sessionToken").notNull().unique(),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
})

export const verificationTokens = sqliteTable("verificationToken", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
})

export const otps = sqliteTable("otp", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  code: text("code").notNull(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  used: integer("used", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$default(() => new Date()),
  userId: text("userId").references(() => users.id, { onDelete: "set null" }),
})

export const conversations = sqliteTable("conversation", {
  id: text("id").primaryKey(),
  title: text("title").notNull().default("New Chat"),
  persona: text("persona").notNull().default("friendly"),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$default(() => new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().$default(() => new Date()).$onUpdate(() => new Date()),
})

export const messages = sqliteTable("message", {
  id: text("id").primaryKey(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  conversationId: text("conversationId").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$default(() => new Date()),
})
