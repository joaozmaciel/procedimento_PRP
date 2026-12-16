import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Marca } from './Marca'

export function Girando({ className = 'h-5 w-5' }: { className?: string }) {
  return <LoaderCircle className={`animate-spin ${className}`} aria-hidden />
}

export function TelaCarregando({
  mensagem = 'Carregando…',
}: {
  mensagem?: string
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-porcelana-50 px-6">
      <Marca />
      <div className="flex items-center gap-2 text-sm font-medium text-tinta-500">
        <Girando className="h-4 w-4 text-marca-600" />
        {mensagem}
      </div>
    </div>
  )
}

interface EstadoVazioProps {
  icone: ReactNode
  titulo: string
  descricao: string
  children?: ReactNode
}

export function EstadoVazio({
  icone,
  titulo,
  descricao,
  children,
}: EstadoVazioProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-marca-200 bg-marca-50 text-marca-600">
        {icone}
      </div>
      <h2 className="font-display text-base font-bold text-tinta-900">{titulo}</h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-tinta-500">
        {descricao}
      </p>
      {children && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>
      )}
    </div>
  )
}
