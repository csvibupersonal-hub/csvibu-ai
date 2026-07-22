import { NextResponse } from "next/server"
import { db } from "@/db"
import { otps } from "@/db/schema"

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 })
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString()

    await db.insert(otps).values({
      id: crypto.randomUUID(),
      email,
      code,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    })

    console.log("DEV MODE - OTP for", email, ":", code)

    return NextResponse.json({ success: true, dev: true, code })
  } catch (error) {
    console.error("OTP send error:", error)
    return NextResponse.json({ error: "Failed to send code" }, { status: 500 })
  }
}
