"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import { Bot, Square, Loader2, LogIn } from "lucide-react"
import { Sidebar } from "@/components/chat/Sidebar"
import { MessageBubble } from "@/components/chat/MessageBubble"
import { ChatInput } from "@/components/chat/ChatInput"
import { PersonaBar } from "@/components/chat/PersonaBar"
import { useChatStore } from "@/lib/store"
import type { MessageType } from "@/lib/types"

export default function ChatPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const isGuest = typeof window !== "undefined" && window.localStorage.getItem("csvibu-guest") === "true"
  const {
    conversations, setConversations,
    currentConversationId, setCurrentConversation,
    sidebarOpen, selectedPersona,
  } = useChatStore()

  const [messages, setMessages] = useState<MessageType[]>([])
  const [streaming, setStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState("")

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (status === "unauthenticated" && !isGuest) router.push("/login")
  }, [status, router, isGuest])

  useEffect(() => {
    if (!isGuest) fetchConversations()
    else {
      const saved = localStorage.getItem("csvibu-guest-msgs")
      if (saved) {
        try { setMessages(JSON.parse(saved)) } catch {}
      }
    }
  }, [isGuest])

  useEffect(() => {
    if (isGuest && messages.length > 0) {
      localStorage.setItem("csvibu-guest-msgs", JSON.stringify(messages.slice(-100)))
    }
  }, [messages, isGuest])

  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/conversations")
      const data = await res.json()
      if (data.conversations) setConversations(data.conversations)
    } catch {}
  }

  const loadConversation = async (id: string) => {
    setCurrentConversation(id)
    setStreamingContent("")
    try {
      const res = await fetch(`/api/conversations/${id}`)
      const data = await res.json()
      if (data.conversation) setMessages(data.conversation.messages)
    } catch {}
  }

  const handleNewChat = () => {
    setCurrentConversation(null)
    setMessages([])
    setStreamingContent("")
  }

  const handleDeleteConversation = async (id: string) => {
    try {
      await fetch("/api/conversations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id }),
      })
      if (currentConversationId === id) handleNewChat()
      fetchConversations()
    } catch {}
  }

  const handleStop = () => {
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streamingContent])

  const handleSend = useCallback(async (message: string) => {
    if (streaming) return
    setStreaming(true)
    setStreamingContent("")

    const guestId = isGuest ? localStorage.getItem("csvibu-guest-id") || (() => { const id = crypto.randomUUID(); localStorage.setItem("csvibu-guest-id", id); return id })() : null

    const userMsg: MessageType = { id: crypto.randomUUID(), role: "user", content: message, createdAt: new Date() }
    const assistantMsg: MessageType = { id: crypto.randomUUID(), role: "assistant", content: "", createdAt: new Date() }
    setMessages((prev) => [...prev, userMsg, assistantMsg])

    abortRef.current = new AbortController()

    try {
      const res = await fetch("/api/chat", {
        signal: abortRef.current.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          conversationId: isGuest ? undefined : currentConversationId,
          persona: selectedPersona,
          guest: isGuest || undefined,
          guestId,
        }),
      })

      if (!res.body) throw new Error("No stream")

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullContent = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split("\n").filter(Boolean)

        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            if (data.error) {
              setMessages((prev) => { const u = [...prev]; const l = u[u.length-1]; if (l?.role === "assistant") l.content = "⚠️ Error getting response."; return u })
              setStreamingContent(""); break
            }
            if (data.content) { fullContent += data.content; setStreamingContent(fullContent) }
            if (data.done) {
              setMessages((prev) => { const u = [...prev]; const l = u[u.length-1]; if (l?.role === "assistant") l.content = fullContent; return u })
              setStreamingContent("")
              if (!data.guest && data.conversationId) { setCurrentConversation(data.conversationId); fetchConversations() }
            }
          } catch {}
        }
      }
    } catch (e: any) {
      if (e?.name === "AbortError") {
        setMessages((prev) => { const u = [...prev]; const l = u[u.length-1]; if (l?.role === "assistant") l.content = streamingContent || "(interrupted)"; return u })
        setStreamingContent("")
      }
    }

    abortRef.current = null
    setStreaming(false)
  }, [currentConversationId, selectedPersona, streaming, streamingContent, isGuest])

  if (status === "loading") {
    return <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-violet-400" /></div>
  }

  return (
    <div className="h-screen bg-[#0a0a0f] flex overflow-hidden">
      <Sidebar
        conversations={conversations}
        onNewChat={handleNewChat}
        onSelectConversation={loadConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {isGuest && (
          <div className="bg-violet-500/10 border-b border-violet-500/20 px-4 py-2 text-center">
            <span className="text-xs text-violet-300">
              Guest mode — chats are local only.{" "}
              <button onClick={() => { localStorage.removeItem("csvibu-guest"); router.push("/login") }} className="underline hover:text-violet-200">
                Sign in to save
              </button>
            </span>
          </div>
        )}
        <div className={`transition-all duration-300 ${sidebarOpen ? "" : "pl-16"}`}>
          <PersonaBar />
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.length === 0 && !streaming && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center"
              >
                <motion.div animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }} transition={{ duration: 4, repeat: Infinity }}>
                  <Bot className="w-16 h-16 text-violet-400/30 mb-4" />
                </motion.div>
                <h2 className="text-xl font-bold text-gradient mb-2">How can I help you?</h2>
                <p className="text-sm text-gray-500 max-w-md">Pick a vibe above and let's chat.</p>
              </motion.div>
            )}

            <AnimatePresence>
              {messages.map((msg, i) => <MessageBubble key={msg.id} role={msg.role} content={msg.content} index={i} />)}
            </AnimatePresence>

            {streaming && streamingContent && <MessageBubble role="assistant" content={streamingContent} index={messages.length} />}
            {streaming && !streamingContent && messages.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-indigo-300" />
                </div>
                <div className="flex items-center gap-1">
                  {[0,0.2,0.4].map((d) => (
                    <motion.span key={d} animate={{ opacity: [0,1,0] }} transition={{ duration:1.5, repeat:Infinity, delay:d }} className="w-2 h-2 rounded-full bg-violet-400" />
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="relative">
          {streaming && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="absolute -top-12 left-1/2 -translate-x-1/2 z-10">
              <button onClick={handleStop} className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm font-medium flex items-center gap-2 hover:bg-red-500/30 transition-all">
                <Square className="w-3.5 h-3.5 fill-red-300" /> Stop generating
              </button>
            </motion.div>
          )}
          <ChatInput onSend={handleSend} disabled={streaming} />
        </div>
      </div>
    </div>
  )
}
