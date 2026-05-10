export type DietLabel = 'veg' | 'non-veg' | 'vegan' | 'egg'

export interface FoodItem {
  name: string
  diet: DietLabel
  /** 0 (mild) – 10 (fiery); sweets often 0–2 unless spiced */
  spicyIndex: number
  oneLineContext: string
}

export type BotPayload = {
  responseType: 'food' | 'refusal'
  replyMarkdown: string
  foods: FoodItem[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'model'
  content: string
  foods?: FoodItem[]
  createdAt: number
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  updatedAt: number
}
