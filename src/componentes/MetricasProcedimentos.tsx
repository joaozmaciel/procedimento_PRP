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
 * Faixa de indicadores da listagem. Os números marcados como "na página"
 * referem-se apenas aos registros visíveis, evitando leituras ambíguas.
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
      destaque: true,
    },
    {
      rotulo: 'Nesta página',
      valor: exibidos,
      detalhe: `página ${pagina} de ${totalPaginas}`,
      icone: Layers3,
      destaque: false,
    },
    {
      rotulo: 'Locais',
      valor: locais,
      detalhe: 'na página atual',
      icone: MapPin,
      destaque: false,
    },
    {
      rotulo: 'Equipe',
      valor: equipe,
      detalhe: 'na página atual',
      icone: Users,
      destaque: false,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cartoes.map((cartao) => {
        const Icone = cartao.icone
        return (
          <div
            key={cartao.rotulo}
            className={`relative overflow-hidden rounded-2xl border p-4 shadow-[0_1px_2px_rgba(11,29,42,0.04)] ${
              cartao.destaque
                ? 'border-tinta-800 bg-tinta-950 text-porcelana-50'
                : 'border-porcelana-200 bg-white/85'
            }`}
          >
            <div
              className={`absolute inset-x-0 top-0 h-0.5 ${
                cartao.destaque
                  ? 'bg-gradient-to-r from-marca-300 via-marca-500 to-transparent'
                  : 'bg-gradient-to-r from-marca-300/80 to-transparent'
              }`}
              aria-hidden
            />
            <div className="flex items-start justify-between gap-2">
              <p
                className={`text-[9px] font-bold uppercase tracking-[0.16em] ${
                  cartao.destaque ? 'text-tinta-300' : 'text-tinta-500'
                }`}
              >
                {cartao.rotulo}
              </p>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  cartao.destaque
                    ? 'bg-white/[0.06] text-marca-300 ring-1 ring-white/10'
                    : 'bg-marca-50 text-marca-700 ring-1 ring-marca-200/60'
                }`}
              >
                <Icone className="h-3.5 w-3.5" aria-hidden />
              </span>
            </div>
            <p
              className={`font-display mt-2.5 text-[28px] font-extrabold leading-none tracking-tight tabular-nums ${
                cartao.destaque ? 'text-marca-300' : 'text-tinta-950'
              }`}
            >
              {cartao.valor}
            </p>
            <p
              className={`mt-1.5 truncate text-[10px] ${
                cartao.destaque ? 'text-tinta-400' : 'text-tinta-400'
              }`}
            >
              {cartao.detalhe}
            </p>
          </div>
        )
      })}
    </div>
  )
}
