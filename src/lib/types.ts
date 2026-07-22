export type PersonaId = "genz" | "ragebait" | "friendly" | "research" | "normal"

export interface MessageType {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: Date
}

export interface ConversationType {
  id: string
  title: string
  persona: string
  messages: MessageType[]
  createdAt: Date
  updatedAt: Date
}
