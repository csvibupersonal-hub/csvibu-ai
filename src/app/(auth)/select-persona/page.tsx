"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion } from "framer-motion"
import { personas } from "@/lib/prompts/personas"
import { ArrowRight, Bot, Loader2 } from "lucide-react"

export default function SelectPersonaPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [selected, setSelected] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
      </div>
    )
  }

  const handleContinue = async () => {
    if (!selected) return
    setLoading(true)
    try {
      await fetch("/api/user/persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona: selected }),
      })
      router.push("/chat")
    } catch {
      router.push("/chat")
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative z-10 w-full max-w-2xl px-4"
    >
      <div className="glass-strong rounded-3xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-500/20 mb-3"
          >
            <Bot className="w-7 h-7 text-violet-400" />
          </motion.div>
          <h1 className="text-2xl font-bold text-gradient">Pick Your AI Vibe</h1>
          <p className="text-sm text-gray-400">Choose how your AI should talk to you</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {personas.map((p) => (
            <motion.button
              key={p.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelected(p.id)}
              className={`relative p-4 rounded-2xl text-left transition-all duration-300 ${
                selected === p.id
                  ? "bg-gradient-to-br " + p.color + " shadow-lg"
                  : "bg-white/5 border border-white/10 hover:bg-white/10"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{p.icon}</span>
                <div>
                  <h3 className="font-semibold text-white">{p.name}</h3>
                  <p className={`text-xs mt-1 ${selected === p.id ? "text-white/80" : "text-gray-400"}`}>
                    {p.description}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <button
          onClick={handleContinue}
          disabled={!selected || loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 
                    text-white font-medium flex items-center justify-center gap-2
                    hover:from-violet-500 hover:to-indigo-500 transition-all 
                    disabled:opacity-50 shadow-lg shadow-violet-500/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Start Chatting <ArrowRight className="w-4 h-4" /></>}
        </button>
      </div>
    </motion.div>
  )
}
