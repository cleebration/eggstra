// Speggi – Eggons Freund, ein Speckstreifen (vereinfachte Spiel-Figur).
export default function Speggi({ size = 60, className = '', title = 'Speggi' }) {
  return (
    <svg
      className={'speggi ' + className}
      viewBox="0 0 64 140"
      width={size * (64 / 140) * 2}
      height={size * 2}
      role="img"
      aria-label={title}
    >
      <path
        d="M18 8 Q30 28 18 48 Q6 68 18 88 Q30 108 18 132 L46 132 Q58 108 46 88 Q34 68 46 48 Q58 28 46 8 Z"
        fill="#C9533A"
        stroke="#8E2F1E"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M27 10 Q39 30 27 50 Q15 70 27 90 Q39 110 27 130" stroke="#F4C9AE" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M38 10 Q50 30 38 50 Q26 70 38 90 Q50 110 38 130" stroke="#E98E70" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      <circle cx="25" cy="58" r="4.2" fill="#262019" />
      <circle cx="40" cy="58" r="4.2" fill="#262019" />
      <circle cx="26.4" cy="56.6" r="1.4" fill="#fff" />
      <circle cx="41.4" cy="56.6" r="1.4" fill="#fff" />
      <path d="M25 70 q7 8 15 0" stroke="#262019" strokeWidth="2.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}
