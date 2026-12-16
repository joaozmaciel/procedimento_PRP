import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
  aberto: boolean
  titulo: string
  descricao?: string
  aoFechar: () => void
  children: ReactNode
  rodape?: ReactNode
  largura?: 'md' | 'lg'
  bloqueado?: boolean
}

export function Modal({
  aberto,
  titulo,
  descricao,
  aoFechar,
  children,
  rodape,
  largura = 'md',
  bloqueado = false,
}: ModalProps) {
  const tituloId = useId()
  const descricaoId = useId()
  const referenciaDialogo = useRef<HTMLDivElement>(null)

  // Move o foco para o diálogo ao abrir e o restaura ao fechar.
  useEffect(() => {
    if (!aberto) return
    const focoAnterior = document.activeElement as HTMLElement | null
    const timer = window.setTimeout(() => referenciaDialogo.current?.focus(), 0)
    return () => {
      window.clearTimeout(timer)
      focoAnterior?.focus?.()
    }
  }, [aberto])

  useEffect(() => {
    if (!aberto) return

    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === 'Escape' && !bloqueado) {
        aoFechar()
        return
      }

      if (evento.key !== 'Tab') return

      const focaveis = referenciaDialogo.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focaveis || focaveis.length === 0) return

      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]
      const ativo = document.activeElement

      if (evento.shiftKey && (ativo === primeiro || ativo === referenciaDialogo.current)) {
        evento.preventDefault()
        ultimo.focus()
      } else if (!evento.shiftKey && ativo === ultimo) {
        evento.preventDefault()
        primeiro.focus()
      }
    }

    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', aoTeclar)

    return () => {
      document.body.style.overflow = overflowAnterior
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto, aoFechar, bloqueado])

  if (!aberto) return null

  return createPortal(
    <div
      className="nao-imprimir fixed inset-0 z-50 flex items-end justify-center bg-tinta-950/65 p-4 backdrop-blur-sm sm:items-center"
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !bloqueado) aoFechar()
      }}
    >
      <div
        ref={referenciaDialogo}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={descricao ? descricaoId : undefined}
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl border border-porcelana-200 bg-white shadow-2xl shadow-tinta-950/25 outline-none ${
          largura === 'lg' ? 'max-w-2xl' : 'max-w-lg'
        }`}
      >
        <div className="flex items-start gap-4 border-b border-porcelana-200 px-6 py-5">
          <div className="min-w-0 flex-1">
            <h2
              id={tituloId}
              className="font-display text-lg font-extrabold tracking-tight text-tinta-950"
            >
              {titulo}
            </h2>
            {descricao && (
              <p
                id={descricaoId}
                className="mt-1 text-sm leading-relaxed text-tinta-500"
              >
                {descricao}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={aoFechar}
            disabled={bloqueado}
            className="rounded-lg p-1.5 text-tinta-400 transition hover:bg-porcelana-100 hover:text-tinta-700 disabled:opacity-40"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">{children}</div>

        {rodape && (
          <div className="flex flex-col-reverse gap-3 border-t border-porcelana-200 bg-porcelana-50/80 px-6 py-4 sm:flex-row sm:justify-end">
            {rodape}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
