import { create } from "zustand"
import type { ConversationType } from "./types"

interface ChatStore {
  conversations: ConversationType[]
  currentConversationId: string | null
  sidebarOpen: boolean
  selectedPersona: string
  setConversations: (convs: ConversationType[]) => void
  setCurrentConversation: (id: string | null) => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setSelectedPersona: (persona: string) => void
}

export const useChatStore = create<ChatStore>((set) => ({
  conversations: [],
  currentConversationId: null,
  sidebarOpen: true,
  selectedPersona: "friendly",
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (id) => set({ currentConversationId: id }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSelectedPersona: (persona) => set({ selectedPersona: persona }),
}))
