import { ShieldCheck } from 'lucide-react'

interface AvisoSensivelProps {
  compacto?: boolean
}

export function AvisoSensivel({ compacto = false }: AvisoSensivelProps) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-marca-200/80 bg-marca-50/70 text-marca-950 ${
        compacto ? 'px-4 py-3' : 'p-4'
      }`}
      role="note"
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-lg bg-marca-100 text-marca-700 ${
          compacto ? 'h-7 w-7' : 'h-8 w-8'
        }`}
      >
        <ShieldCheck className="h-4 w-4" aria-hidden />
      </span>
      <p className={`${compacto ? 'text-xs' : 'text-sm'} leading-relaxed`}>
        <strong className="font-semibold">Dados sensíveis (LGPD).</strong> O
        acesso é autenticado e as exportações ficam registradas para auditoria.
        Não compartilhe relatórios por canais inseguros.
      </p>
    </div>
  )
}
