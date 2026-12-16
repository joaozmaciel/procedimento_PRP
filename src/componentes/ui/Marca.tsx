import { IconePRP } from './IconePRP'

interface MarcaProps {
  invertida?: boolean
  compacta?: boolean
}

/**
 * Assinatura institucional: VMclínica + especialidade + linha de produto.
 * `invertida` para fundos escuros; `compacta` para cabeçalhos móveis.
 */
export function Marca({ invertida = false, compacta = false }: MarcaProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full ${
          invertida
            ? 'bg-white/[0.04] ring-1 ring-white/15'
            : 'bg-porcelana-100 ring-1 ring-porcelana-200'
        }`}
      >
        <span
          className={`absolute inset-1 rounded-full border ${
            invertida ? 'border-marca-300/25' : 'border-marca-500/30'
          }`}
          aria-hidden
        />
        <span
          className={`absolute inset-2.5 rounded-full border ${
            invertida ? 'border-white/10' : 'border-tinta-900/10'
          }`}
          aria-hidden
        />
        <IconePRP
          className="relative h-6 w-5"
          invertido={invertida}
        />
      </span>

      <div className="min-w-0">
        <p
          className={`font-display truncate text-[15px] font-extrabold leading-none tracking-tight ${
            invertida ? 'text-white' : 'text-tinta-950'
          }`}
        >
          VM<span className="text-marca-500">clínica</span>
        </p>
        <p
          className={`mt-1 truncate text-[8px] font-semibold uppercase tracking-[0.22em] ${
            invertida ? 'text-tinta-300' : 'text-tinta-500'
          }`}
        >
          Ortopedia e Reabilitação
        </p>
        {!compacta && (
          <p
            className={`mt-1.5 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] ${
              invertida ? 'text-marca-300' : 'text-marca-700'
            }`}
          >
            <span
              className={`h-1 w-1 rounded-full ${
                invertida ? 'bg-marca-400' : 'bg-marca-500'
              }`}
              aria-hidden
            />
            Procedimento PRP
          </p>
        )}
      </div>
    </div>
  )
}
