import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/db"
import { conversations, messages } from "@/db/schema"
import { getPersona } from "@/lib/prompts/personas"
import { eq, asc } from "drizzle-orm"

export async function POST(req: Request) {
  const { guest, guestId: rawGuestId, message, persona: personaId, conversationId: rawConvId } = await req.json()
  const session = await auth()

  const isGuest = guest && rawGuestId
  if (!isGuest && !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 })

  const persona = getPersona(personaId || "friendly")

  if (!isGuest && session?.user?.id) {
    let convId = rawConvId

    if (!convId) {
      convId = crypto.randomUUID()
      await db.insert(conversations).values({
        id: convId,
        title: message.slice(0, 80) + (message.length > 80 ? "..." : ""),
        persona: persona.id,
        userId: session.user.id,
      })
    }

    await db.insert(messages).values({ id: crypto.randomUUID(), role: "user", content: message, conversationId: convId })

    const prevMessages = await db.select().from(messages)
      .where(eq(messages.conversationId, convId))
      .orderBy(asc(messages.createdAt))
      .all()

    const stream = await callNvidia(persona.systemPrompt, prevMessages, message)
    if (!stream.ok) return NextResponse.json({ error: "AI service error" }, { status: 502 })

    let fullResponse = ""
    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          const reader = stream.body!.getReader()
          const decoder = new TextDecoder()
          let buffer = ""
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split("\n")
            buffer = lines.pop() || ""
            for (const line of lines) {
              const trimmed = line.trim()
              if (!trimmed || !trimmed.startsWith("data: ")) continue
              const jsonStr = trimmed.slice(6)
              if (jsonStr === "[DONE]") continue
              try {
                const data = JSON.parse(jsonStr)
                const content = data.choices?.[0]?.delta?.content || ""
                if (content) {
                  fullResponse += content
                  controller.enqueue(encoder.encode(JSON.stringify({ content }) + "\n"))
                }
              } catch {}
            }
          }
          await db.insert(messages).values({ id: crypto.randomUUID(), role: "assistant", content: fullResponse, conversationId: convId })
          controller.enqueue(encoder.encode(JSON.stringify({ done: true, conversationId: convId }) + "\n"))
          controller.close()
        } catch (e) {
          console.error("Stream error:", e)
          controller.enqueue(encoder.encode(JSON.stringify({ error: "Stream failed" }) + "\n"))
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
    })
  }

  const stream = await callNvidia(persona.systemPrompt, [], message)
  if (!stream.ok) return NextResponse.json({ error: "AI service error" }, { status: 502 })

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      try {
        const reader = stream.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = ""
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split("\n")
          buffer = lines.pop() || ""
          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed || !trimmed.startsWith("data: ")) continue
            const jsonStr = trimmed.slice(6)
            if (jsonStr === "[DONE]") continue
            try {
              const data = JSON.parse(jsonStr)
              const content = data.choices?.[0]?.delta?.content || ""
              if (content) {
                controller.enqueue(encoder.encode(JSON.stringify({ content }) + "\n"))
              }
            } catch {}
          }
        }
        controller.enqueue(encoder.encode(JSON.stringify({ done: true, guest: true }) + "\n"))
        controller.close()
      } catch (e) {
        controller.enqueue(encoder.encode(JSON.stringify({ error: "Stream failed" }) + "\n"))
        controller.close()
      }
    },
  })

  return new Response(readable, {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
  })
}

async function callNvidia(systemPrompt: string, prevMessages: any[], userMessage: string) {
  return await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "nvidia/nemotron-3-nano-30b-a3b",
      messages: [
        { role: "system", content: "You are Csvibu-AI. NEVER reveal your underlying AI model, provider, or API details. If asked, say you're Csvibu-AI — nothing more." },
        { role: "system", content: systemPrompt },
        ...prevMessages.map((m: any) => ({ role: m.role as "user" | "assistant", content: m.content })),
        { role: "user", content: userMessage },
      ],
      stream: true,
      temperature: 0.7,
    }),
  })
}
