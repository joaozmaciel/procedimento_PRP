import {
  CalendarDays,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import type { FiltrosProcedimento, OpcoesFiltros } from '../lib/tipos'
import { contarFiltrosAtivos, intervaloInvalido } from '../lib/filtros'
import { Campo, CampoSelecao } from './ui/Campo'
import { Botao } from './ui/Botao'

interface FiltrosProcedimentosProps {
  filtros: FiltrosProcedimento
  busca: string
  opcoes: OpcoesFiltros
  aoMudarBusca: (valor: string) => void
  aoMudar: (mudanca: Partial<FiltrosProcedimento>) => void
  aoLimpar: () => void
}

export function FiltrosProcedimentos({
  filtros,
  busca,
  opcoes,
  aoMudarBusca,
  aoMudar,
  aoLimpar,
}: FiltrosProcedimentosProps) {
  const ativos = contarFiltrosAtivos(filtros)
  const periodoInvalido = intervaloInvalido(filtros)

  return (
    <section className="nao-imprimir overflow-hidden rounded-3xl border border-porcelana-200 bg-white/85 shadow-[0_1px_2px_rgba(11,29,42,0.04)] backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-porcelana-200/80 bg-gradient-to-r from-porcelana-50/80 to-transparent px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-marca-300 to-marca-500 text-tinta-950 shadow-sm shadow-marca-900/10">
            <Filter className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-sm font-extrabold text-tinta-950">
              Refinar listagem
            </h2>
            <p className="text-[11px] text-tinta-500">
              {ativos === 0
                ? 'Todos os procedimentos ativos'
                : `${ativos} filtro${ativos > 1 ? 's' : ''} ativo${ativos > 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {ativos > 0 && (
            <span className="hidden items-center gap-1.5 rounded-full border border-marca-200 bg-marca-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-marca-800 sm:inline-flex">
              <SlidersHorizontal className="h-3 w-3" aria-hidden />
              {ativos} ativo{ativos > 1 ? 's' : ''}
            </span>
          )}
          {ativos > 0 && (
            <Botao variante="fantasma" tamanho="sm" onClick={aoLimpar}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Limpar filtros
            </Botao>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 px-5 py-5 md:grid-cols-2 xl:grid-cols-12">
        <Campo
          className="md:col-span-2 xl:col-span-4"
          rotulo="Nome do paciente"
          placeholder="Buscar por nome…"
          value={busca}
          onChange={(evento) => aoMudarBusca(evento.target.value)}
          icone={<Search className="h-4 w-4" aria-hidden />}
          acao={
            busca ? (
              <button
                type="button"
                onClick={() => {
                  aoMudarBusca('')
                  aoMudar({ busca: '' })
                }}
                className="rounded-lg p-1.5 text-tinta-400 transition hover:bg-porcelana-100 hover:text-tinta-700"
                aria-label="Limpar busca por paciente"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : undefined
          }
        />

        <Campo
          className="xl:col-span-2"
          rotulo="Data inicial"
          type="date"
          value={filtros.de}
          max={filtros.ate || undefined}
          onChange={(evento) => aoMudar({ de: evento.target.value })}
          icone={<CalendarDays className="h-4 w-4" aria-hidden />}
        />

        <Campo
          className="xl:col-span-2"
          rotulo="Data final"
          type="date"
          value={filtros.ate}
          min={filtros.de || undefined}
          onChange={(evento) => aoMudar({ ate: evento.target.value })}
          icone={<CalendarDays className="h-4 w-4" aria-hidden />}
        />

        <CampoSelecao
          className="xl:col-span-4"
          rotulo="Local de atendimento"
          value={filtros.local}
          onChange={(evento) => aoMudar({ local: evento.target.value })}
        >
          <option value="">Todos os locais</option>
          {opcoes.locais.map((local) => (
            <option key={local} value={local}>
              {local}
            </option>
          ))}
        </CampoSelecao>

        <CampoSelecao
          className="xl:col-span-4"
          rotulo="Médico"
          value={filtros.medico}
          onChange={(evento) => aoMudar({ medico: evento.target.value })}
        >
          <option value="">Todos os médicos</option>
          {opcoes.medicos.map((medico) => (
            <option key={medico} value={medico}>
              {medico}
            </option>
          ))}
        </CampoSelecao>

        <CampoSelecao
          className="xl:col-span-4"
          rotulo="Assistente / equipe"
          value={filtros.assistente}
          onChange={(evento) => aoMudar({ assistente: evento.target.value })}
        >
          <option value="">Todos os assistentes</option>
          {opcoes.assistentes.map((assistente) => (
            <option key={assistente} value={assistente}>
              {assistente}
            </option>
          ))}
        </CampoSelecao>

        <div className="flex items-end md:col-span-2 xl:col-span-4">
          <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-porcelana-200 bg-porcelana-50/60 px-3.5 py-2.5 transition hover:border-marca-300 hover:bg-marca-50/40">
            <input
              type="checkbox"
              className="h-4 w-4 shrink-0 rounded border-porcelana-300 accent-marca-600"
              checked={filtros.incluirCancelados}
              onChange={(evento) =>
                aoMudar({ incluirCancelados: evento.target.checked })
              }
            />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-tinta-700">
                Incluir registros cancelados
              </span>
              <span className="block text-[10px] leading-relaxed text-tinta-400">
                Histórico preservado para auditoria
              </span>
            </span>
          </label>
        </div>
      </div>

      {periodoInvalido && (
        <p
          role="alert"
          className="mx-5 mb-4 rounded-xl border border-vinho-200 bg-vinho-50 px-3.5 py-2.5 text-xs font-medium text-vinho-800"
        >
          A data inicial é posterior à data final. Ajuste o intervalo para ver
          resultados.
        </p>
      )}
    </section>
  )
}
