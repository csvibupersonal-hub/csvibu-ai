"use client"

import { motion } from "framer-motion"
import { personas } from "@/lib/prompts/personas"
import { useChatStore } from "@/lib/store"

export function PersonaBar() {
  const { selectedPersona, setSelectedPersona } = useChatStore()
  const current = personas.find((p) => p.id === selectedPersona) || personas[0]

  return (
    <div className="border-b border-white/5 px-4 py-2">
      <div className="max-w-4xl mx-auto flex items-center gap-2 overflow-x-auto">
        {personas.map((p) => (
          <motion.button
            key={p.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedPersona(p.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium 
                        whitespace-nowrap transition-all ${
              selectedPersona === p.id
                ? "bg-gradient-to-r " + p.color + " text-white shadow-lg"
                : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
            }`}
          >
            <span>{p.icon}</span>
            <span>{p.name}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
