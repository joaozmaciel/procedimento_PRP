import type { ReactNode } from 'react'

interface CabecalhoPaginaProps {
  /** Título principal. Padrão: a assinatura do produto. */
  titulo?: string
  /** Rótulo da tela atual (ex.: Procedimentos, Relatórios). */
  contexto?: string
  descricao?: string
  children?: ReactNode
}

/**
 * Cabeçalho editorial compartilhado: marca institucional, produto PRP e
 * contexto da tela. Mantém a identidade "PROCEDIMENTO PRP" em todas as rotas.
 */
export function CabecalhoPagina({
  titulo = 'PROCEDIMENTO PRP',
  contexto,
  descricao,
  children,
}: CabecalhoPaginaProps) {
  const padrao = titulo === 'PROCEDIMENTO PRP'
  const [inicio, fim] = padrao ? ['PROCEDIMENTO', 'PRP'] : [titulo, '']

  return (
    <header className="nao-imprimir relative mb-7 overflow-hidden rounded-3xl border border-porcelana-200 bg-white/70 px-5 py-6 shadow-[0_1px_2px_rgba(11,29,42,0.04)] backdrop-blur sm:px-7 sm:py-7">
      <div
        className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-marca-300/25"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-2 -top-8 h-32 w-32 rounded-full border border-marca-300/20"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-10 top-8 h-16 w-16 rounded-full bg-marca-300/10 blur-xl"
        aria-hidden
      />

      <div className="relative flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="h-px w-8 bg-marca-500" aria-hidden />
            <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-marca-700">
              VMclínica · Ortopedia e Reabilitação
            </p>
          </div>

          <h1 className="font-display mt-3 text-[30px] font-extrabold leading-none tracking-tight text-tinta-950 sm:text-[38px]">
            {inicio}
            {fim && (
              <>
                {' '}
                <span className="text-marca-600">{fim}</span>
              </>
            )}
          </h1>
          <p className="mt-2 text-sm font-medium tracking-wide text-tinta-500">
            {padrao ? 'Plasma Rico em Plaquetas' : 'Procedimento PRP · Plasma Rico em Plaquetas'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
            {contexto && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-marca-300/60 bg-marca-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-marca-800">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-marca-500"
                  aria-hidden
                />
                {contexto}
              </span>
            )}
            {descricao && (
              <p className="max-w-xl text-[13px] leading-relaxed text-tinta-500">
                {descricao}
              </p>
            )}
          </div>
        </div>

        {children && (
          <div className="nao-imprimir flex shrink-0 flex-wrap items-center gap-2 xl:justify-end">
            {children}
          </div>
        )}
      </div>
    </header>
  )
}
