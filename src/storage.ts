import type { Conversation } from './types'

const STORAGE_KEY = 'savory-atlas-conversations-v1'
const ACTIVE_KEY = 'savory-atlas-active-id-v1'

function safeParse(raw: string | null): Conversation[] {
  if (!raw) return []
  try {
    const data = JSON.parse(raw) as unknown
    if (!Array.isArray(data)) return []
    return data as Conversation[]
  } catch {
    return []
  }
}

export function loadConversations(): Conversation[] {
  return safeParse(localStorage.getItem(STORAGE_KEY))
}

export function saveConversations(list: Conversation[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function loadActiveId(): string | null {
  return localStorage.getItem(ACTIVE_KEY)
}

export function saveActiveId(id: string | null): void {
  if (id) localStorage.setItem(ACTIVE_KEY, id)
  else localStorage.removeItem(ACTIVE_KEY)
}
