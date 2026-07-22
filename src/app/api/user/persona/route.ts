import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { persona } = await req.json()
  const validPersonas = ["genz", "ragebait", "friendly", "research", "normal"]

  if (!validPersonas.includes(persona)) {
    return NextResponse.json({ error: "Invalid persona" }, { status: 400 })
  }

  return NextResponse.json({ success: true, persona })
}
