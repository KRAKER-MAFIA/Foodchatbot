import type { Conversation } from '../types'

type Props = {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
  onNewChat: () => void
}

export function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
}: Props) {
  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <aside className="conv-sidebar" aria-label="Chat history">
      <div className="conv-sidebar__brand">
        <div className="conv-sidebar__logo" aria-hidden>
          <span>SA</span>
        </div>
        <div>
          <div className="conv-sidebar__brand-title">Savory Atlas</div>
          <div className="conv-sidebar__brand-tag">State-by-state flavors</div>
        </div>
      </div>

      <button type="button" className="new-chat-btn" onClick={onNewChat}>
        <span className="new-chat-btn__plus">+</span>
        <span>New tasting</span>
      </button>

      <nav className="conv-list">
        <div className="conv-list__label">Recent chats</div>
        {sorted.length === 0 && (
          <p className="conv-list__empty">Saved threads will show up here automatically.</p>
        )}
        {sorted.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`conv-item ${c.id === activeId ? 'conv-item--active' : ''}`}
            onClick={() => onSelect(c.id)}
          >
            <span className="conv-item__title">{c.title || 'Untitled chat'}</span>
            <span className="conv-item__meta">
              {new Date(c.updatedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
