export function FoodLoadingOverlay() {
  return (
    <div className="food-loading" role="status" aria-live="polite" aria-busy="true">
      <div className="food-loading__glow" />
      <div className="food-loading__stage">
        <svg
          className="food-loading__svg"
          viewBox="0 0 200 120"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <defs>
            <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="silver" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="102" rx="72" ry="8" fill="rgba(0,0,0,0.35)" />
          <g className="plate-spin">
            <ellipse cx="100" cy="88" rx="56" ry="14" fill="url(#gold)" opacity="0.95" />
            <ellipse cx="100" cy="84" rx="48" ry="11" fill="#fff7ed" opacity="0.9" />
            <ellipse cx="100" cy="80" rx="38" ry="8" fill="#ffedd5" />
          </g>
          <g className="knife-sway">
            <path
              d="M148 18 L158 22 L142 96 L132 92 Z"
              fill="url(#silver)"
              stroke="#64748b"
              strokeWidth="1"
            />
            <rect x="130" y="88" width="18" height="6" rx="2" fill="#475569" />
          </g>
          <g className="fork-sway">
            <path
              d="M52 20 L58 20 L58 40 L62 40 L62 20 L68 20 L68 40 L72 40 L72 20 L78 20 L78 88 L68 92 L62 92 Z"
              fill="url(#silver)"
              stroke="#64748b"
              strokeWidth="0.8"
            />
          </g>
          <circle className="steam s1" cx="88" cy="52" r="3" fill="#fff" opacity="0.5" />
          <circle className="steam s2" cx="100" cy="46" r="2.5" fill="#fff" opacity="0.45" />
          <circle className="steam s3" cx="112" cy="50" r="2.8" fill="#fff" opacity="0.4" />
        </svg>
        <p className="food-loading__caption">Plating your recommendations…</p>
      </div>
    </div>
  )
}
