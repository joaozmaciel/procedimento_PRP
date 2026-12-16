interface IlustracaoVialProps {
  className?: string
}

/**
 * Tubo de coleta estilizado: plasma dourado no topo, interface leucocitária
 * e hemácias ao fundo — referência direta ao material da terapia PRP.
 */
export function IlustracaoVial({ className = '' }: IlustracaoVialProps) {
  return (
    <svg
      viewBox="0 0 190 380"
      className={className}
      role="img"
      aria-label="Tubo de coleta com plasma rico em plaquetas"
    >
      <defs>
        <linearGradient id="prp-plasma" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8BF6C" />
          <stop offset="0.55" stopColor="#C08A35" />
          <stop offset="1" stopColor="#94601E" />
        </linearGradient>
        <linearGradient id="prp-sangue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A2E3B" />
          <stop offset="1" stopColor="#431820" />
        </linearGradient>
        <linearGradient id="prp-tampa" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E1CDAA" />
          <stop offset="0.55" stopColor="#C9B087" />
          <stop offset="1" stopColor="#A98E63" />
        </linearGradient>
        <linearGradient id="prp-vidro" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="0.45" stopColor="rgba(255,255,255,0.04)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.14)" />
        </linearGradient>
        <filter id="prp-sombra" x="-30%" y="-10%" width="160%" height="130%">
          <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#02080d" floodOpacity="0.55" />
        </filter>
      </defs>

      <ellipse cx="95" cy="352" rx="52" ry="12" fill="#02080d" opacity="0.45" />

      <g filter="url(#prp-sombra)">
        {/* Tampa */}
        <rect x="48" y="24" width="94" height="62" rx="12" fill="url(#prp-tampa)" />
        <g stroke="#8A714A" strokeWidth="1.5" opacity="0.55">
          <line x1="52" y1="38" x2="138" y2="38" />
          <line x1="52" y1="47" x2="138" y2="47" />
          <line x1="52" y1="56" x2="138" y2="56" />
          <line x1="52" y1="65" x2="138" y2="65" />
          <line x1="52" y1="74" x2="138" y2="74" />
        </g>

        {/* Corpo do tubo */}
        <rect x="55" y="84" width="80" height="252" rx="40" fill="url(#prp-vidro)" />

        {/* Conteúdo: hemácias */}
        <path
          d="M56 196h78v101a39 39 0 0 1-78 0z"
          fill="url(#prp-sangue)"
        />
        {/* Interface leucocitária */}
        <rect x="56" y="188" width="78" height="9" fill="#EBD9B4" opacity="0.85" />
        {/* Plasma rico em plaquetas */}
        <path d="M56 152h78v37H56z" fill="url(#prp-plasma)" />
        <rect x="56" y="143" width="78" height="10" fill="#E6C47C" opacity="0.9" />

        {/* Reflexos de vidro */}
        <rect x="64" y="96" width="13" height="208" rx="6.5" fill="rgba(255,255,255,0.16)" />
        <rect x="120" y="104" width="5" height="170" rx="2.5" fill="rgba(255,255,255,0.1)" />
        <rect
          x="55"
          y="84"
          width="80"
          height="252"
          rx="40"
          fill="none"
          stroke="rgba(255,255,255,0.32)"
          strokeWidth="2"
        />
        <rect
          x="61"
          y="90"
          width="68"
          height="240"
          rx="34"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {/* Etiqueta discreta */}
        <rect x="66" y="250" width="58" height="34" rx="5" fill="rgba(251,249,245,0.9)" />
        <text
          x="95"
          y="266"
          textAnchor="middle"
          fontFamily="Manrope Variable, sans-serif"
          fontSize="11"
          fontWeight="800"
          fill="#7A2E3B"
        >
          PRP
        </text>
        <text
          x="95"
          y="277"
          textAnchor="middle"
          fontFamily="Inter Variable, sans-serif"
          fontSize="5.5"
          letterSpacing="1"
          fill="#714A24"
        >
          PLASMA
        </text>
      </g>
    </svg>
  )
}
