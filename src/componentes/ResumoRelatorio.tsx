import { MapPin, Stethoscope, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ResumoRelatorio } from '../lib/agrupamentos'
import { percentual } from '../lib/formatadores'

interface CartoesResumoProps {
  resumo: ResumoRelatorio
}

const cartoes = [
  {
    chave: 'total' as const,
    rotulo: 'Total de Procedimentos:',
    sufixo: '',
    tom: 'ouro' as const,
  },
  {
    chave: 'locais' as const,
    rotulo: 'Locais Atendidos:',
    sufixo: 'Unidades',
    tom: 'ouro' as const,
  },
  {
    chave: 'medicos' as const,
    rotulo: 'Médicos Responsáveis:',
    sufixo: '',
    tom: 'azul' as const,
  },
  {
    chave: 'assistentes' as const,
    rotulo: 'Assistentes de Apoio:',
    sufixo: '',
    tom: 'azul' as const,
  },
]

/**
 * Cartões de resumo do documento exportável, no padrão do relatório
 * institucional: dois cartões em tom plasma e dois em azul clínico.
 */
export function CartoesResumo({ resumo }: CartoesResumoProps) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 print:grid-cols-4 print:gap-2">
      {cartoes.map((cartao) => {
        const ouro = cartao.tom === 'ouro'
        return (
          <div
            key={cartao.chave}
            className={`cartao-documento rounded-xl border px-4 py-4 print:break-inside-avoid print:px-3 print:py-2.5 ${
              ouro
                ? 'border-[#D9B36C] bg-[#FBF3E3]'
                : 'border-[#B9CBD6] bg-[#EEF4F7]'
            }`}
          >
            <p className="text-[10.5px] font-semibold leading-tight text-tinta-800 print:text-[8px]">
              {cartao.rotulo}
            </p>
            <p className="font-display mt-2 flex items-baseline gap-1.5 text-[38px] font-extrabold leading-none tracking-tight tabular-nums text-tinta-950 print:mt-1 print:text-[20px]">
              {resumo[cartao.chave]}
              {cartao.sufixo && (
                <span className="text-[12px] font-semibold tracking-normal text-tinta-600 print:text-[8px]">
                  {cartao.sufixo}
                </span>
              )}
            </p>
          </div>
        )
      })}
    </div>
  )
}

type AbaAgrupamento = 'local' | 'medico' | 'assistente'

interface PainelAgrupamentosProps {
  resumo: ResumoRelatorio
  aba: AbaAgrupamento
  aoMudarAba: (aba: AbaAgrupamento) => void
}

interface DefinicaoGrupo {
  id: AbaAgrupamento
  rotuloCurto: string
  titulo: string
  dados: { rotulo: string; quantidade: number }[]
  icone: ReactNode
}

export function PainelAgrupamentos({
  resumo,
  aba,
  aoMudarAba,
}: PainelAgrupamentosProps) {
  const grupos: DefinicaoGrupo[] = [
    {
      id: 'local',
      rotuloCurto: 'Local',
      titulo: 'Procedimentos por local de atendimento',
      dados: resumo.gruposLocal,
      icone: <MapPin className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'medico',
      rotuloCurto: 'Médico',
      titulo: 'Procedimentos por médico',
      dados: resumo.gruposMedico,
      icone: <Stethoscope className="h-4 w-4" aria-hidden />,
    },
    {
      id: 'assistente',
      rotuloCurto: 'Assistente',
      titulo: 'Procedimentos por assistente / equipe',
      dados: resumo.gruposAssistente,
      icone: <Users className="h-4 w-4" aria-hidden />,
    },
  ]

  return (
    <div>
      <div className="nao-imprimir inline-flex flex-wrap gap-1 rounded-xl border border-porcelana-200 bg-white/85 p-1 shadow-sm">
        {grupos.map((grupo) => (
          <button
            key={grupo.id}
            type="button"
            onClick={() => aoMudarAba(grupo.id)}
            aria-pressed={aba === grupo.id}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide transition ${
              aba === grupo.id
                ? 'bg-tinta-900 text-porcelana-50 shadow-sm'
                : 'text-tinta-500 hover:bg-porcelana-50 hover:text-tinta-800'
            }`}
          >
            <span className={aba === grupo.id ? 'text-marca-300' : 'text-tinta-400'}>
              {grupo.icone}
            </span>
            {grupo.rotuloCurto}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4 print:grid print:grid-cols-3 print:gap-4 print:space-y-0">
        {grupos.map((grupo) => (
          <section
            key={grupo.id}
            className={`rounded-2xl border border-porcelana-200 bg-white/85 p-5 shadow-[0_1px_2px_rgba(11,29,42,0.04)] ${
              aba === grupo.id ? 'block' : 'hidden'
            } print:block print:break-inside-avoid`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-porcelana-200/80 pb-3">
              <div>
                <p className="font-display text-sm font-extrabold text-tinta-950">
                  {grupo.titulo}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wide text-tinta-400">
                  {grupo.dados.length} agrupamento
                  {grupo.dados.length === 1 ? '' : 's'}
                </p>
              </div>
              <span className="rounded-full border border-marca-200 bg-marca-50 px-2.5 py-1 text-[10px] font-bold tabular-nums text-marca-800">
                {resumo.total}
              </span>
            </div>

            {grupo.dados.length === 0 ? (
              <p className="py-8 text-center text-sm text-tinta-400">
                Sem dados para os filtros atuais.
              </p>
            ) : (
              <ul className="mt-4 space-y-3.5">
                {grupo.dados.map((item) => (
                  <li key={item.rotulo}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span
                        className="min-w-0 flex-1 truncate text-[11px] font-semibold text-tinta-700"
                        title={item.rotulo}
                      >
                        {item.rotulo}
                      </span>
                      <span className="shrink-0 text-[11px] font-bold tabular-nums text-tinta-950">
                        {item.quantidade}
                        <span className="ml-1 font-medium text-marca-700">
                          {percentual(item.quantidade, resumo.total)}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-porcelana-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-marca-300 to-marca-600"
                        style={{
                          width: percentual(item.quantidade, resumo.total),
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
