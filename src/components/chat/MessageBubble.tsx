"use client"

import { motion } from "framer-motion"
import { Bot, User } from "lucide-react"
import ReactMarkdown from "react-markdown"

interface MessageBubbleProps {
  role: "user" | "assistant"
  content: string
  index: number
}

export function MessageBubble({ role, content, index }: MessageBubbleProps) {
  const isUser = role === "user"

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${
        isUser ? "bg-violet-500/20" : "bg-indigo-500/20"
      }`}>
        {isUser ? <User className="w-4 h-4 text-violet-300" /> : <Bot className="w-4 h-4 text-indigo-300" />}
      </div>
      <div className={`max-w-[80%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-tr-md"
            : "glass rounded-tl-md text-gray-200"
        }`}>
          <ReactMarkdown
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer"
                   className="text-violet-300 hover:text-violet-200 underline underline-offset-2">
                  {children}
                </a>
              ),
              code: ({ children }) => (
                <code className="bg-white/5 px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>
              ),
              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
      </div>
    </motion.div>
  )
}
