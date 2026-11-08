// Eggon – das weiche Frühstücksei (vereinfachte Spiel-Figur, keine Buch-Illustration).
// mood: 'froh' | 'traurig' | 'hungrig' | 'muede' | 'schlaeft' | 'staunt'
let uid = 0

export default function Eggon({ size = 120, mood = 'froh', className = '', title = 'Eggon' }) {
  const id = 'eg' + (uid++ % 100000)
  const augen = () => {
    if (mood === 'schlaeft' || mood === 'muede') {
      return (
        <g stroke="#262019" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M40 80 q6 5 12 0" />
          <path d="M68 80 q6 5 12 0" />
        </g>
      )
    }
    const r = mood === 'staunt' ? 6.2 : 5.4
    return (
      <g>
        <circle cx="46" cy="78" r={r} fill="#262019" />
        <circle cx="74" cy="78" r={r} fill="#262019" />
        <circle cx="48" cy="76" r="1.8" fill="#fff" />
        <circle cx="76" cy="76" r="1.8" fill="#fff" />
        {mood === 'traurig' && (
          <g stroke="#262019" strokeWidth="2.6" strokeLinecap="round">
            <path d="M38 66 l12 4" />
            <path d="M82 66 l-12 4" />
          </g>
        )}
      </g>
    )
  }
  const mund = () => {
    switch (mood) {
      case 'traurig':
        return <path d="M51 103 q9 -7 18 0" stroke="#262019" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      case 'hungrig':
      case 'staunt':
        return <ellipse cx="60" cy="100" rx="6" ry="7" fill="#7A2E1F" />
      case 'schlaeft':
        return <ellipse cx="60" cy="100" rx="3.5" ry="2.6" fill="#7A2E1F" />
      case 'muede':
        return <path d="M53 100 h14" stroke="#262019" strokeWidth="3" strokeLinecap="round" />
      default:
        return <path d="M49 96 q11 12 22 0" stroke="#262019" strokeWidth="3.2" fill="#7A2E1F" strokeLinecap="round" strokeLinejoin="round" />
    }
  }
  return (
    <svg
      className={'eggon ' + className}
      viewBox="0 0 120 140"
      width={size}
      height={size * (140 / 120)}
      role="img"
      aria-label={title}
    >
      <defs>
        <radialGradient id={id + 'y'} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FBD24E" />
          <stop offset="70%" stopColor="#F2A30E" />
          <stop offset="100%" stopColor="#E07C00" />
        </radialGradient>
        <linearGradient id={id + 's'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="100%" stopColor="#F3E6CB" />
        </linearGradient>
      </defs>
      {/* Ärmchen */}
      <g stroke="#262019" strokeWidth="3.4" strokeLinecap="round" fill="none">
        <path d="M16 96 q-10 0 -12 -10" />
        <path d="M104 96 q10 0 12 -10" />
      </g>
      {/* Eiweiß-Oberfläche + glänzender Dotter */}
      <ellipse cx="60" cy="42" rx="35" ry="11" fill="#fff" stroke="#E6DCC6" strokeWidth="1.5" />
      <ellipse cx="60" cy="38" rx="16" ry="10" fill={'url(#' + id + 'y)'} />
      <ellipse cx="54" cy="34" rx="5" ry="3" fill="rgba(255,255,255,.7)" />
      {/* Schale mit Zickzack-Rand */}
      <path
        d="M24 44 L30 37 L36 45 L42 37 L48 45 L54 37 L60 45 L66 37 L72 45 L78 37 L84 45 L90 37 L96 44 C104 60 108 76 108 92 C108 118 86 134 60 134 C34 134 12 118 12 92 C12 76 16 60 24 44Z"
        fill={'url(#' + id + 's)'}
        stroke="#E0D2B4"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Bäckchen */}
      <ellipse cx="36" cy="94" rx="7.5" ry="5" fill="#F59A9A" opacity=".65" />
      <ellipse cx="84" cy="94" rx="7.5" ry="5" fill="#F59A9A" opacity=".65" />
      {augen()}
      {mund()}
      {mood === 'schlaeft' && (
        <text x="92" y="30" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="18" fill="#6F6A62">z</text>
      )}
    </svg>
  )
}
