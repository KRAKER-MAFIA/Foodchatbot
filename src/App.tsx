import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChatArea } from './components/ChatArea'
import { ConversationSidebar } from './components/ConversationSidebar'
import { FoodLoadingOverlay } from './components/FoodLoadingOverlay'
import { SidePanel } from './components/SidePanel'
import { generateFoodReply, getApiKey } from './gemini'
import {
  loadActiveId,
  loadConversations,
  saveActiveId,
  saveConversations,
} from './storage'
import type { ChatMessage, Conversation, FoodItem } from './types'

function newId(): string {
  return crypto.randomUUID()
}

function titleFromMessage(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t) return 'New tasting'
  return t.length > 42 ? `${t.slice(0, 40)}…` : t
}

function lastModelFoods(messages: ChatMessage[]): FoodItem[] {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.role === 'model' && m.foods?.length) return m.foods
  }
  return []
}

function applyUserMessage(
  prev: Conversation[],
  activeId: string | null,
  userMsg: ChatMessage,
  text: string,
): {
  next: Conversation[]
  convId: string
  historyForApi: ChatMessage[]
} {
  let conv = activeId ? prev.find((c) => c.id === activeId) : undefined
  let list = prev

  if (!conv) {
    conv = {
      id: newId(),
      title: 'New tasting',
      messages: [],
      updatedAt: Date.now(),
    }
    list = [conv, ...prev]
  }

  const historyForApi = conv.messages
  const nextTitle =
    conv.messages.length === 0 ? titleFromMessage(text) : conv.title

  const next = list.map((c) =>
    c.id === conv.id
      ? {
          ...c,
          title: nextTitle,
          messages: [...c.messages, userMsg],
          updatedAt: Date.now(),
        }
      : c,
  )

  return { next, convId: conv.id, historyForApi }
}

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations(),
  )
  const [activeId, setActiveId] = useState<string | null>(() => {
    const saved = loadActiveId()
    const list = loadConversations()
    if (saved && list.some((c) => c.id === saved)) return saved
    return list[0]?.id ?? null
  })
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const active = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  )

  const messages = active?.messages ?? []

  const panelFoods = useMemo(() => lastModelFoods(messages), [messages])

  useEffect(() => {
    saveConversations(conversations)
  }, [conversations])

  useEffect(() => {
    saveActiveId(activeId)
  }, [activeId])

  const handleNewChat = useCallback(() => {
    const fresh: Conversation = {
      id: newId(),
      title: 'New tasting',
      messages: [],
      updatedAt: Date.now(),
    }
    setConversations((prev) => [fresh, ...prev])
    setActiveId(fresh.id)
    setInput('')
    setError(null)
  }, [])

  const handleSelect = useCallback((id: string) => {
    setActiveId(id)
    setError(null)
  }, [])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || isThinking) return

    try {
      getApiKey()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Missing API key')
      return
    }

    const userMsg: ChatMessage = {
      id: newId(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
    }

    const batch = applyUserMessage(conversations, activeId, userMsg, text)
    setConversations(batch.next)
    setActiveId((cur) => cur ?? batch.convId)
    setInput('')
    setIsThinking(true)
    setError(null)

    try {
      const payload = await generateFoodReply(batch.historyForApi, text)
      const modelMsg: ChatMessage = {
        id: newId(),
        role: 'model',
        content: payload.replyMarkdown,
        foods: payload.foods,
        createdAt: Date.now(),
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === batch.convId
            ? {
                ...c,
                messages: [...c.messages, modelMsg],
                updatedAt: Date.now(),
              }
            : c,
        ),
      )
    } catch (e) {
      const errText =
        e instanceof Error ? e.message : 'Something went wrong reaching the chef AI.'
      setError(errText)
      const fallback: ChatMessage = {
        id: newId(),
        role: 'model',
        content:
          `I hit a snag connecting to the kitchen cloud: **${errText}**\n\n` +
          'Please check your API key and network, then ask again about a regional dish you are craving.',
        foods: [],
        createdAt: Date.now(),
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === batch.convId
            ? {
                ...c,
                messages: [...c.messages, fallback],
                updatedAt: Date.now(),
              }
            : c,
        ),
      )
    } finally {
      setIsThinking(false)
    }
  }, [input, isThinking, conversations, activeId])

  return (
    <div className="app-shell">
      <ConversationSidebar
        conversations={conversations}
        activeId={activeId ?? ''}
        onSelect={handleSelect}
        onNewChat={handleNewChat}
      />

      <main className="app-main">
        <div className="app-main__chat-col">
          {error && (
            <div className="app-banner" role="alert">
              {error}
            </div>
          )}
          <ChatArea
            messages={messages}
            input={input}
            onInput={setInput}
            onSend={handleSend}
            disabled={isThinking}
          />
        </div>
        <div className="app-main__side-col">
          <SidePanel foods={panelFoods} isThinking={isThinking} />
        </div>
      </main>

      {isThinking && <FoodLoadingOverlay />}
    </div>
  )
}
