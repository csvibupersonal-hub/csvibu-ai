"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import { Send, Loader2 } from "lucide-react"

interface ChatInputProps {
  onSend: (message: string) => void
  disabled: boolean
  placeholder?: string
}

export function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [input, setInput] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px"
    }
  }, [input])

  const handleSubmit = () => {
    if (!input.trim() || disabled) return
    onSend(input.trim())
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-t border-white/5 p-4"
    >
      <div className="max-w-4xl mx-auto">
        <div className="glass-strong rounded-2xl p-1.5 flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || "Type your message..."}
            rows={1}
            disabled={disabled}
            className="flex-1 bg-transparent text-white placeholder:text-gray-500 text-sm px-3 py-2.5 
                      resize-none focus:outline-none max-h-[200px]"
          />
          <button
            onClick={handleSubmit}
            disabled={disabled || !input.trim()}
            className="p-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white
                      hover:from-violet-500 hover:to-indigo-500 transition-all disabled:opacity-30 
                      disabled:cursor-not-allowed flex-shrink-0"
          >
            {disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-[10px] text-gray-600 text-center mt-2">
          AI responses are generated in real-time with web search. Powered by NVIDIA Cloud.
        </p>
      </div>
    </motion.div>
  )
}
