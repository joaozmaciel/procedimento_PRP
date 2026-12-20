import { ClipboardList, Layers3, MapPin, Users } from 'lucide-react'

interface MetricasProcedimentosProps {
  total: number
  exibidos: number
  pagina: number
  totalPaginas: number
  locais: number
  equipe: number
}

/**
 * Indicadores da listagem no mesmo padrão dos cartões do relatório:
 * dois cartões em tom plasma (ouro) e dois em azul clínico.
 * Os números marcados como "na página" referem-se apenas aos registros
 * visíveis, evitando leituras ambíguas.
 */
export function MetricasProcedimentos({
  total,
  exibidos,
  pagina,
  totalPaginas,
  locais,
  equipe,
}: MetricasProcedimentosProps) {
  const cartoes = [
    {
      rotulo: 'Total filtrado',
      valor: total,
      detalhe: 'registros no recorte atual',
      icone: ClipboardList,
      tom: 'ouro' as const,
    },
    {
      rotulo: 'Nesta página',
      valor: exibidos,
      detalhe: `página ${pagina} de ${totalPaginas}`,
      icone: Layers3,
      tom: 'ouro' as const,
    },
    {
      rotulo: 'Locais',
      valor: locais,
      detalhe: 'na página atual',
      icone: MapPin,
      tom: 'azul' as const,
    },
    {
      rotulo: 'Equipe',
      valor: equipe,
      detalhe: 'na página atual',
      icone: Users,
      tom: 'azul' as const,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cartoes.map((cartao) => {
        const ouro = cartao.tom === 'ouro'
        const Icone = cartao.icone
        return (
          <div
            key={cartao.rotulo}
            className={`cartao-documento rounded-xl border px-4 py-4 ${
              ouro
                ? 'border-[#D9B36C] bg-[#FBF3E3]'
                : 'border-[#B9CBD6] bg-[#EEF4F7]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[10.5px] font-semibold leading-tight text-tinta-800">
                {cartao.rotulo}
              </p>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                  ouro
                    ? 'bg-[#F1DFC0] text-marca-800'
                    : 'bg-[#DDE9EF] text-tinta-600'
                }`}
              >
                <Icone className="h-3 w-3" aria-hidden />
              </span>
            </div>
            <p className="font-display mt-2 flex items-baseline gap-1.5 text-[38px] font-extrabold leading-none tracking-tight tabular-nums text-tinta-950">
              {cartao.valor}
            </p>
            <p className="mt-1.5 text-[10px] font-medium text-tinta-500">
              {cartao.detalhe}
            </p>
          </div>
        )
      })}
    </div>
  )
}
