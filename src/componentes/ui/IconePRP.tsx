import { useId } from 'react'

interface IconePRPProps {
  className?: string
  /** Versão para fundos escuros (vidro mais claro). */
  invertido?: boolean
}

/**
 * Símbolo da marca: tubo de coleta centrifugado, com plasma dourado no topo,
 * interface leucocitária e hemácias na base. Funciona como ícone principal
 * do produto em qualquer tamanho.
 */
export function IconePRP({ className = '', invertido = false }: IconePRPProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const plasma = `plasma-${id}`
  const sangue = `sangue-${id}`
  const tampa = `tampa-${id}`
  const vidro = `vidro-${id}`

  return (
    <svg
      viewBox="0 0 24 32"
      className={className}
      role="img"
      aria-label="Tubo de PRP centrifugado"
    >
      <defs>
        <linearGradient id={plasma} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0CE86" />
          <stop offset="0.6" stopColor="#C08A35" />
          <stop offset="1" stopColor="#9A6520" />
        </linearGradient>
        <linearGradient id={sangue} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A3546" />
          <stop offset="1" stopColor="#431820" />
        </linearGradient>
        <linearGradient id={tampa} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9D9B8" />
          <stop offset="0.55" stopColor="#C9B087" />
          <stop offset="1" stopColor="#A98E63" />
        </linearGradient>
        <linearGradient id={vidro} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgba(255,255,255,0.5)" />
          <stop offset="0.5" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.28)" />
        </linearGradient>
      </defs>

      {/* Tampa */}
      <rect x="6.4" y="1" width="11.2" height="4.4" rx="1.6" fill={`url(#${tampa})`} />
      <g stroke="#8A714A" strokeWidth="0.5" opacity="0.5">
        <line x1="7.4" y1="2.5" x2="16.6" y2="2.5" />
        <line x1="7.4" y1="4" x2="16.6" y2="4" />
      </g>

      {/* Corpo do tubo */}
      <rect
        x="7.4"
        y="5.4"
        width="9.2"
        height="25.2"
        rx="4.6"
        fill={invertido ? 'rgba(255,255,255,0.12)' : `url(#${vidro})`}
      />

      {/* Hemácias */}
      <rect x="7.9" y="19" width="8.2" height="11.1" rx="4.1" fill={`url(#${sangue})`} />
      {/* Interface leucocitária */}
      <rect x="7.9" y="17.9" width="8.2" height="1.3" fill="#EBD9B4" opacity="0.92" />
      {/* Plasma dourado */}
      <rect x="7.9" y="12.4" width="8.2" height="5.5" fill={`url(#${plasma})`} />

      {/* Reflexos de vidro */}
      <rect x="9.3" y="7" width="1.5" height="18" rx="0.75" fill="rgba(255,255,255,0.42)" />
      <rect
        x="7.4"
        y="5.4"
        width="9.2"
        height="25.2"
        rx="4.6"
        fill="none"
        stroke={invertido ? 'rgba(255,255,255,0.4)' : 'rgba(11,29,42,0.28)'}
        strokeWidth="0.9"
      />
    </svg>
  )
}
