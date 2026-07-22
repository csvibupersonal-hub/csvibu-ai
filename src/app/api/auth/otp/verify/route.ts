import { NextResponse } from "next/server"
import { signIn } from "@/lib/auth"
import { db } from "@/db"
import { users, otps } from "@/db/schema"
import { eq, and, gt, desc } from "drizzle-orm"

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json()
    if (!email || !code) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    const otp = await db.select().from(otps)
      .where(and(eq(otps.email, email), eq(otps.code, code), eq(otps.used, false), gt(otps.expiresAt, new Date())))
      .orderBy(desc(otps.createdAt))
      .limit(1)
      .get()

    if (!otp) {
      return NextResponse.json({ error: "Invalid or expired code" }, { status: 400 })
    }

    await db.update(otps).set({ used: true }).where(eq(otps.id, otp.id))

    let user = await db.select().from(users).where(eq(users.email, email)).get()
    if (!user) {
      const id = crypto.randomUUID()
      await db.insert(users).values({ id, email, name: email.split("@")[0], emailVerified: new Date() })
      user = { id, email, name: email.split("@")[0], image: null, emailVerified: new Date(), createdAt: new Date(), updatedAt: new Date() }
    }

    await signIn("otp", { email, code, redirect: false })
    return NextResponse.json({ success: true, isNewUser: !user.name })
  } catch (error) {
    console.error("OTP verify error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
