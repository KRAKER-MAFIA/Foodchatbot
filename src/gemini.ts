import {
  GoogleGenerativeAI,
  SchemaType,
  type ObjectSchema,
} from '@google/generative-ai'
import type { BotPayload, ChatMessage, FoodItem } from './types'

/** Prefer fast models; IDs must exist in your project's ListModels response. */
const MODEL_WISHLIST = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
  'gemini-1.5-pro',
] as const

const MODEL_CACHE_KEY = 'savory-atlas-gemini-model-v1'

type ListModelsResponse = {
  models?: Array<{
    name: string
    supportedGenerationMethods?: string[]
  }>
}

/** `undefined` = not loaded yet; empty array = loaded but none / failed */
let listedModelIds: string[] | undefined

function getCachedModelId(): string | null {
  try {
    return sessionStorage.getItem(MODEL_CACHE_KEY)
  } catch {
    return null
  }
}

function setCachedModelId(id: string): void {
  try {
    sessionStorage.setItem(MODEL_CACHE_KEY, id)
  } catch {
    /* ignore */
  }
}

async function fetchModelsFromApi(apiKey: string): Promise<string[]> {
  const url = new URL('https://generativelanguage.googleapis.com/v1beta/models')
  url.searchParams.set('key', apiKey)
  const res = await fetch(url.toString())
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`ListModels ${res.status}: ${body.slice(0, 200)}`)
  }
  const data = (await res.json()) as ListModelsResponse
  return (
    data.models
      ?.filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m) => m.name.replace(/^models\//, '')) ?? []
  )
}

async function getCandidateModelIds(apiKey: string): Promise<string[]> {
  if (listedModelIds === undefined) {
    try {
      listedModelIds = await fetchModelsFromApi(apiKey)
    } catch {
      listedModelIds = []
    }
  }

  const available = listedModelIds ?? []

  const fromWishlist = MODEL_WISHLIST.filter((id) => available.includes(id))
  if (fromWishlist.length) return [...fromWishlist]

  if (available.length) {
    const scored = available
      .filter(
        (id) =>
          id.startsWith('gemini-') &&
          !id.includes('embedding') &&
          !id.includes('aqa') &&
          !id.toLowerCase().includes('imagen'),
      )
      .sort((a, b) => a.localeCompare(b))
    if (scored.length) return scored
  }

  return [...MODEL_WISHLIST]
}

const SYSTEM_INSTRUCTION = `You are **Savory Atlas**, a glamorous culinary concierge for regional and state-level food discovery worldwide (e.g. Indian states, US states, provinces).

## Scope
- Only answer questions about food, ingredients, dishes, where to eat them in a region, seasons for enjoying them, and polite food-related small talk that stays on cuisine.
- If the user asks anything not about food (math, code, homework, politics, general trivia, personal advice unrelated to dining, etc.), you MUST set responseType to "refusal", foods to [], and replyMarkdown to a warm, brief refusal that never answers their off-topic request—only invites them back to regional food exploration.

## Food replies (responseType "food")
- Tone: modern, luxurious, sensory, celebratory of flavor—use tasteful emoji and rich Markdown (headings, blockquotes, short paragraphs). No plain wall of text.
- When the user asks for **suggestions** for a state/region (spicy, sweets, famous, breakfast, street food, etc.), feature **4–5 distinct dishes** that truly match the *exact* angle:
  - "spicy" → heat-forward savory items, not sweets.
  - "sweets" / "dessert" → mithai & sweet traditions, low spice index unless clearly spiced.
  - "famous" / "iconic" → representative must-try mix (can span savory & sweet).
  - Never recycle the same five dishes across different intent keywords for the same state in one session—vary selections logically by intent.
- For **each** dish in replyMarkdown, weave in: how to eat/enjoy it, which part of the state/region it is commonly associated with, and the **best season or time window** to seek it.
- Close replyMarkdown with **exactly 3–4 short lines** (separate paragraphs or line breaks) inviting the user to explore another state, another craving (sweet/spicy/street), or a deeper dive—keep it welcoming.

## Structured foods array
- Include one object per dish you highlighted (same 4–5 items).
- diet must be one of: veg, non-veg, vegan, egg (pick the most accurate).
- spicyIndex: integer 0–10 (0–2 typical for classic sweets unless clearly spiced).
- oneLineContext: a single vivid line on nature of the dish or how it should be consumed.

Output MUST follow the JSON schema given; no prose outside JSON.`

const foodItemSchema: ObjectSchema = {
  type: SchemaType.OBJECT,
  properties: {
    name: { type: SchemaType.STRING },
    diet: {
      type: SchemaType.STRING,
      format: 'enum',
      enum: ['veg', 'non-veg', 'vegan', 'egg'],
    },
    spicyIndex: { type: SchemaType.INTEGER },
    oneLineContext: { type: SchemaType.STRING },
  },
  required: ['name', 'diet', 'spicyIndex', 'oneLineContext'],
}

const responseSchema: ObjectSchema = {
  type: SchemaType.OBJECT,
  properties: {
    responseType: {
      type: SchemaType.STRING,
      format: 'enum',
      enum: ['food', 'refusal'],
    },
    replyMarkdown: { type: SchemaType.STRING },
    foods: {
      type: SchemaType.ARRAY,
      items: foodItemSchema,
    },
  },
  required: ['responseType', 'replyMarkdown', 'foods'],
}

function clampSpice(n: number): number {
  if (Number.isNaN(n)) return 0
  return Math.max(0, Math.min(10, Math.round(n)))
}

function normalizeFoods(raw: FoodItem[] | undefined): FoodItem[] {
  if (!Array.isArray(raw)) return []
  return raw.map((f) => ({
    name: String(f.name ?? '').trim() || 'Unnamed dish',
    diet: (['veg', 'non-veg', 'vegan', 'egg'].includes(f.diet)
      ? f.diet
      : 'veg') as FoodItem['diet'],
    spicyIndex: clampSpice(Number(f.spicyIndex)),
    oneLineContext: String(f.oneLineContext ?? '').trim() || 'Savor slowly and share the story of the region.',
  }))
}

function parsePayload(text: string): BotPayload {
  const parsed = JSON.parse(text) as BotPayload
  return {
    responseType: parsed.responseType === 'refusal' ? 'refusal' : 'food',
    replyMarkdown: String(parsed.replyMarkdown ?? '').trim(),
    foods: parsed.responseType === 'refusal' ? [] : normalizeFoods(parsed.foods),
  }
}

export function getApiKey(): string {
  const key = import.meta.env.VITE_GEMINI_API_KEY?.trim()
  if (!key) {
    throw new Error(
      'Missing VITE_GEMINI_API_KEY. Add it to a .env file in the project root.',
    )
  }
  return key
}

async function tryGenerate(
  genAI: GoogleGenerativeAI,
  modelName: string,
  contents: ReturnType<typeof buildContents>,
): Promise<BotPayload> {
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
      responseSchema,
    },
  })
  const result = await model.generateContent({ contents })
  const text = result.response.text()
  return parsePayload(text)
}

function buildContents(history: ChatMessage[], userText: string) {
  return [
    ...history.map((m) => ({
      role: m.role === 'user' ? ('user' as const) : ('model' as const),
      parts: [{ text: m.content }],
    })),
    { role: 'user' as const, parts: [{ text: userText }] },
  ]
}

export async function generateFoodReply(
  history: ChatMessage[],
  userText: string,
): Promise<BotPayload> {
  const apiKey = getApiKey()
  const genAI = new GoogleGenerativeAI(apiKey)
  const contents = buildContents(history, userText)

  const cached = getCachedModelId()
  const candidates = await getCandidateModelIds(apiKey)
  const ordered = cached
    ? [cached, ...candidates.filter((id) => id !== cached)]
    : candidates

  let lastErr: unknown
  for (const modelName of ordered) {
    try {
      const payload = await tryGenerate(genAI, modelName, contents)
      setCachedModelId(modelName)
      return payload
    } catch (e) {
      lastErr = e
      const msg = e instanceof Error ? e.message : String(e)
      if (msg.includes('404') && cached === modelName) {
        try {
          sessionStorage.removeItem(MODEL_CACHE_KEY)
        } catch {
          /* ignore */
        }
      }
    }
  }

  throw lastErr instanceof Error
    ? lastErr
    : new Error('Could not reach Gemini. Check API key and model availability.')
}
