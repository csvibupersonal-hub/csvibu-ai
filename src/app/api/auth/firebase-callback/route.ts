import { NextResponse } from "next/server"
import { db } from "@/db"
import { users } from "@/db/schema"
import { eq } from "drizzle-orm"

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 })

    let user = await db.select().from(users).where(eq(users.email, email)).get()
    if (!user) {
      const id = crypto.randomUUID()
      await db.insert(users).values({ id, email, name: email.split("@")[0] })
      user = { id, email, name: email.split("@")[0], image: null, emailVerified: null, createdAt: new Date(), updatedAt: new Date() }
    }

    return NextResponse.json({ success: true, user: { id: user.id, email: user.email } })
  } catch (error) {
    console.error("Firebase callback error:", error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
