import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/db"
import { eq } from "drizzle-orm"
import { users, otps } from "@/db/schema"

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db) as any,
  providers: [
    Credentials({
      id: "firebase",
      name: "Firebase",
      credentials: { email: { label: "Email", type: "email" } },
      async authorize(credentials) {
        if (!credentials?.email) return null
        const email = credentials.email as string

        let user = await db.select().from(users).where(eq(users.email, email)).get()
        if (!user) {
          const id = crypto.randomUUID()
          await db.insert(users).values({ id, email, name: email.split("@")[0] })
          user = { id, email, name: email.split("@")[0], image: null, emailVerified: null, createdAt: new Date(), updatedAt: new Date() }
        }
        return { id: user.id, email: user.email, name: user.name, image: user.image }
      },
    }),
  ],
  pages: {
    signIn: "/login",
    newUser: "/select-persona",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
      }
      return session
    },
    async jwt({ token, user }) {
      if (user) token.sub = user.id
      return token
    },
  },
  session: { strategy: "jwt" },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
})
