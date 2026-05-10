import type { FoodItem } from '../types'

type Props = {
  foods: FoodItem[]
  isThinking: boolean
}

function spiceBar(value: number) {
  const segments = 10
  return (
    <div className="spice-bar" aria-label={`Spice level ${value} out of 10`}>
      {Array.from({ length: segments }, (_, i) => (
        <span
          key={i}
          className={`spice-bar__seg ${i < value ? 'spice-bar__seg--hot' : ''}`}
        />
      ))}
    </div>
  )
}

function dietBadge(diet: FoodItem['diet']) {
  const map: Record<FoodItem['diet'], string> = {
    veg: 'Vegetarian',
    'non-veg': 'Non-veg',
    vegan: 'Vegan',
    egg: 'Contains egg',
  }
  const cls =
    diet === 'non-veg'
      ? 'diet-pill diet-pill--meat'
      : diet === 'vegan'
        ? 'diet-pill diet-pill--vegan'
        : diet === 'egg'
          ? 'diet-pill diet-pill--egg'
          : 'diet-pill diet-pill--veg'
  return <span className={cls}>{map[diet]}</span>
}

export function SidePanel({ foods, isThinking }: Props) {
  return (
    <aside className="side-panel" aria-label="Dishes mentioned in the latest reply">
      <div className="side-panel__header">
        <span className="side-panel__kicker">Tasting notes</span>
        <h2 className="side-panel__title">Latest picks</h2>
        <p className="side-panel__sub">
          Diet labels & spice heat for dishes in Savory Atlas&apos;s last message.
        </p>
      </div>
      <div className="side-panel__body">
        {isThinking && foods.length === 0 && (
          <div className="side-panel__skeleton">
            <div className="sk-line sk-line--lg" />
            <div className="sk-line" />
            <div className="sk-line sk-line--sm" />
          </div>
        )}
        {!isThinking && foods.length === 0 && (
          <div className="side-panel__empty">
            <p>Your dish cards will appear here after the next food reply.</p>
            <p className="muted">Try asking for spicy plates, iconic sweets, or famous street eats from any state.</p>
          </div>
        )}
        {foods.map((f, idx) => (
          <article
            key={`${idx}-${f.name}`}
            className={`dish-card ${isThinking ? 'dish-card--pending' : ''}`}
          >
            <div className="dish-card__top">
              <h3 className="dish-card__name">{f.name}</h3>
              {dietBadge(f.diet)}
            </div>
            <p className="dish-card__context">{f.oneLineContext}</p>
            <div className="dish-card__spice">
              <span className="dish-card__spice-label">Spice index</span>
              <span className="dish-card__spice-num">{f.spicyIndex}/10</span>
            </div>
            {spiceBar(f.spicyIndex)}
          </article>
        ))}
      </div>
    </aside>
  )
}
