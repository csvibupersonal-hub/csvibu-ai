"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Plus, MessageSquare, Trash2, ChevronLeft, Bot, LogOut } from "lucide-react"
import { useChatStore } from "@/lib/store"
import { useSession, signOut } from "next-auth/react"
import { formatDate } from "@/lib/utils"
import type { ConversationType } from "@/lib/types"

interface SidebarProps {
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
  conversations: ConversationType[]
}

export function Sidebar({ onNewChat, onSelectConversation, onDeleteConversation, conversations }: SidebarProps) {
  const { sidebarOpen, toggleSidebar, currentConversationId } = useChatStore()
  const { data: session } = useSession()

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="h-screen flex-shrink-0 overflow-hidden border-r border-white/5"
          >
            <div className="w-[280px] h-full glass flex flex-col">
              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-violet-400" />
                    <span className="font-semibold text-gradient text-sm">Csvibu-AI</span>
                  </div>
                  <button onClick={toggleSidebar} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={onNewChat}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-violet-600/80 to-indigo-600/80 
                            text-white text-sm font-medium flex items-center justify-center gap-2
                            hover:from-violet-500 hover:to-indigo-500 transition-all"
                >
                  <Plus className="w-4 h-4" /> New Chat
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
                {conversations.length === 0 && (
                  <p className="text-xs text-gray-500 text-center py-8">No conversations yet</p>
                )}
                {conversations.map((conv) => (
                  <motion.button
                    key={conv.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => onSelectConversation(conv.id)}
                    className={`w-full p-3 rounded-xl text-left transition-all group relative ${
                      currentConversationId === conv.id
                        ? "bg-violet-500/10 border border-violet-500/20"
                        : "hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white truncate">{conv.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{formatDate(new Date(conv.updatedAt))}</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDeleteConversation(conv.id) }}
                      className="absolute top-2 right-2 p-1 rounded-lg opacity-0 group-hover:opacity-100 
                                hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.button>
                ))}
              </div>

              <div className="p-4 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium text-violet-300">
                        {session?.user?.name?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 truncate">{session?.user?.email}</span>
                  </div>
                  <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2.5 rounded-xl glass-strong text-gray-400 hover:text-white transition-all shadow-lg"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      )}
    </>
  )
}
