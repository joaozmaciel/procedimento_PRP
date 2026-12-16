import type { StatusProcedimento } from '../../lib/tipos'

export function EtiquetaStatus({ status }: { status: StatusProcedimento }) {
  const ativo = status === 'ativo'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ring-1 ring-inset ${
        ativo
          ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
          : 'bg-vinho-50 text-vinho-700 ring-vinho-200'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${ativo ? 'bg-emerald-500' : 'bg-vinho-500'}`}
        aria-hidden
      />
      {ativo ? 'Ativo' : 'Cancelado'}
    </span>
  )
}
