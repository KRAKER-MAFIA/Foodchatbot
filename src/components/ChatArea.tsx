import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../types'
import { MarkdownBody } from './MarkdownBody'

type Props = {
  messages: ChatMessage[]
  input: string
  onInput: (v: string) => void
  onSend: () => void
  disabled: boolean
}

export function ChatArea({ messages, input, onInput, onSend, disabled }: Props) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, disabled])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!disabled && input.trim()) onSend()
    }
  }

  return (
    <div className="chat-area">
      <div className="chat-area__messages">
        {messages.length === 0 && (
          <div className="chat-welcome">
            <h1 className="chat-welcome__title">Where shall we dine next?</h1>
            <p className="chat-welcome__text">
              Ask for <strong>spicy Bihar classics</strong>, <strong>iconic sweets</strong>, or{' '}
              <strong>famous street trays</strong>—each craving gets its own curated set of dishes,
              with where to find them and the season that sings.
            </p>
            <div className="chat-welcome__chips">
              <span className="chip">Spicy food in Bihar</span>
              <span className="chip">Famous desserts in West Bengal</span>
              <span className="chip">Late-night street food in Mumbai</span>
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`msg msg--${m.role}`}
          >
            <div className="msg__avatar" aria-hidden>
              {m.role === 'user' ? 'You' : 'SA'}
            </div>
            <div className="msg__bubble">
              {m.role === 'user' ? (
                <p className="msg__plain">{m.content}</p>
              ) : (
                <MarkdownBody source={m.content} className="msg__md" />
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="composer">
        <textarea
          className="composer__input"
          placeholder="Describe a state, craving, or season—for food only…"
          rows={2}
          value={input}
          onChange={(e) => onInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          type="button"
          className="composer__send"
          onClick={onSend}
          disabled={disabled || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  )
}
