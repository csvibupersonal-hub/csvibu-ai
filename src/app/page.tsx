"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Bot, Sparkles, Globe, Zap, ChevronRight } from "lucide-react"

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session) router.push("/chat")
  }, [session, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          <Bot className="w-12 h-12 text-violet-400" />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-indigo-900/10" />
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-violet-500/5 rounded-full blur-[128px]" />
      <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-indigo-500/5 rounded-full blur-[128px]" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-8"
        >
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 mb-4"
          >
            <Bot className="w-10 h-10 text-violet-400" />
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold">
            <span className="text-gradient">Csvibu-AI</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            AI-powered conversations with real-time web search.
            Hosted on <span className="text-violet-300 font-medium">NVIDIA Cloud Infrastructure</span>.
          </p>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => router.push("/login")}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 
                        text-white font-medium text-lg flex items-center gap-2
                        hover:from-violet-500 hover:to-indigo-500 transition-all 
                        shadow-xl shadow-violet-500/20"
            >
              Get Started <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16 max-w-3xl mx-auto"
          >
            {[
              { icon: Globe, title: "Real Web Search", desc: "Every answer backed by live web data" },
              { icon: Zap, title: "GPU Accelerated", desc: "Powered by NVIDIA Cloud GPUs" },
              { icon: Sparkles, title: "Multiple Personas", desc: "GenZ, Research, Friendly & more" },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="glass-strong rounded-2xl p-5 text-center space-y-2"
              >
                <feature.icon className="w-8 h-8 text-violet-400 mx-auto" />
                <h3 className="font-semibold text-white text-sm">{feature.title}</h3>
                <p className="text-xs text-gray-400">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-xs text-gray-600">
          Powered by NVIDIA Cloud Infrastructure &middot; &copy; 2026 Csvibu-AI
        </p>
      </div>
    </div>
  )
}
