import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

export type VarianteBotao =
  | 'primario'
  | 'ouro'
  | 'secundario'
  | 'perigo'
  | 'fantasma'
export type TamanhoBotao = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

const variantes: Record<VarianteBotao, string> = {
  primario:
    'bg-tinta-900 text-porcelana-50 shadow-sm shadow-tinta-950/20 hover:bg-tinta-800 focus-visible:outline-marca-500',
  ouro:
    'bg-gradient-to-r from-marca-400 to-marca-600 text-tinta-950 shadow-sm shadow-marca-900/20 hover:from-marca-300 hover:to-marca-500 focus-visible:outline-marca-600',
  secundario:
    'border border-porcelana-300 bg-white/80 text-tinta-700 shadow-sm hover:border-marca-300 hover:bg-marca-50/60 focus-visible:outline-marca-500',
  perigo:
    'bg-vinho-700 text-white shadow-sm shadow-vinho-900/20 hover:bg-vinho-800 focus-visible:outline-vinho-600',
  fantasma:
    'text-tinta-600 hover:bg-porcelana-100 hover:text-tinta-900 focus-visible:outline-tinta-400',
}

const tamanhos: Record<TamanhoBotao, string> = {
  sm: 'px-3 py-2 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm',
}

/** Reutilizável em <Link> para manter o mesmo visual de botão. */
export function classesBotao(
  variante: VarianteBotao = 'primario',
  tamanho: TamanhoBotao = 'md',
  extra = '',
): string {
  return [base, variantes[variante], tamanhos[tamanho], extra]
    .filter(Boolean)
    .join(' ')
}

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao
  tamanho?: TamanhoBotao
  carregando?: boolean
  children: ReactNode
}

export function Botao({
  variante = 'primario',
  tamanho = 'md',
  carregando = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...props
}: BotaoProps) {
  return (
    <button
      type={type}
      className={classesBotao(variante, tamanho, className)}
      disabled={disabled || carregando}
      {...props}
    >
      {carregando && (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
      )}
      {children}
    </button>
  )
}

interface BotaoIconeProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  rotulo: string
  children: ReactNode
  tom?: 'neutro' | 'perigo' | 'marca'
}

const tonsIcone = {
  neutro:
    'text-tinta-400 hover:bg-porcelana-100 hover:text-tinta-800',
  perigo: 'text-vinho-500 hover:bg-vinho-50 hover:text-vinho-700',
  marca: 'text-marca-600 hover:bg-marca-50 hover:text-marca-800',
}

export function BotaoIcone({
  rotulo,
  children,
  tom = 'neutro',
  className = '',
  type = 'button',
  ...props
}: BotaoIconeProps) {
  return (
    <button
      type={type}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-600 disabled:cursor-not-allowed disabled:opacity-40 ${tonsIcone[tom]} ${className}`}
      aria-label={rotulo}
      title={rotulo}
      {...props}
    >
      {children}
    </button>
  )
}
