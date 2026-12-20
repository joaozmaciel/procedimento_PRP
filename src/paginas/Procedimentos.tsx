import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ClipboardX,
  FileBarChart2,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { useAutenticacao } from '../contexto/Autenticacao'
import { useAvisos } from '../contexto/Avisos'
import { useFiltrosProcedimento } from '../ganchos/useFiltrosProcedimento'
import { repositorio } from '../lib/dados/repositorio'
import type {
  OpcoesFiltros,
  Procedimento,
  ResultadoPaginado,
} from '../lib/tipos'
import { descreverPeriodo, filtrosParaUrl } from '../lib/filtros'
import { mensagemDeErro } from '../lib/erros'
import {
  formatarData,
  formatarDataHora,
  formatarHorario,
} from '../lib/formatadores'
import { CabecalhoPagina } from '../componentes/ui/CabecalhoPagina'
import { IconePRP } from '../componentes/ui/IconePRP'
import { Botao, classesBotao } from '../componentes/ui/Botao'
import { AvisoSensivel } from '../componentes/ui/AvisoSensivel'
import { EstadoVazio } from '../componentes/ui/Carregando'
import { FiltrosProcedimentos } from '../componentes/FiltrosProcedimentos'
import { TabelaProcedimentos } from '../componentes/TabelaProcedimentos'
import { MetricasProcedimentos } from '../componentes/MetricasProcedimentos'
import { ModalConfirmacao } from '../componentes/ModalConfirmacao'

const POR_PAGINA = 12
const OPCOES_VAZIAS: OpcoesFiltros = {
  locais: [],
  medicos: [],
  assistentes: [],
}

function EsqueletoTabela() {
  return (
    <div
      className="overflow-hidden rounded-lg border border-porcelana-200"
      aria-hidden
    >
      <div className="h-10 bg-tinta-950" />
      {Array.from({ length: 6 }).map((_, indice) => (
        <div
          key={indice}
          className="flex animate-pulse items-center gap-4 border-b border-porcelana-100 px-4 py-4 last:border-b-0"
        >
          <div className="h-3.5 w-24 rounded bg-porcelana-100" />
          <div className="h-3.5 w-40 rounded bg-porcelana-100" />
          <div className="h-3.5 flex-1 rounded bg-porcelana-100" />
          <div className="hidden h-3.5 w-28 rounded bg-porcelana-100 md:block" />
          <div className="hidden h-3.5 w-24 rounded bg-porcelana-100 lg:block" />
          <div className="h-7 w-16 rounded bg-porcelana-100" />
        </div>
      ))}
    </div>
  )
}

export function PaginaProcedimentos() {
  const { usuario } = useAutenticacao()
  const { notificar } = useAvisos()
  const { filtros, busca, definirBusca, atualizar, limpar, pagina, irParaPagina } =
    useFiltrosProcedimento()

  const [opcoes, setOpcoes] = useState<OpcoesFiltros>(OPCOES_VAZIAS)
  const [resultado, setResultado] = useState<ResultadoPaginado<Procedimento> | null>(
    null,
  )
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)
  const [processandoId, setProcessandoId] = useState<string | null>(null)
  const [cancelando, setCancelando] = useState<Procedimento | null>(null)
  const [atualizadoEm, setAtualizadoEm] = useState(new Date())

  const chaveFiltros = JSON.stringify(filtros)

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro('')

    repositorio
      .listar(filtros, pagina, POR_PAGINA)
      .then((resposta) => {
        if (!ativo) return
        setResultado(resposta)
        setAtualizadoEm(new Date())
      })
      .catch((falha) => {
        if (ativo) setErro(mensagemDeErro(falha))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
    // `chaveFiltros` evita buscar novamente a cada render por identidade de objeto.
  }, [chaveFiltros, pagina, versao])

  useEffect(() => {
    let ativo = true
    repositorio
      .opcoes()
      .then((resposta) => {
        if (ativo) setOpcoes(resposta)
      })
      .catch((falha) => {
        console.warn('Falha ao carregar opções de filtro:', falha)
      })
    return () => {
      ativo = false
    }
  }, [versao])

  // Se o último item da página for cancelado, volta para uma página válida.
  useEffect(() => {
    if (!carregando && resultado && resultado.total > 0) {
      const paginas = Math.max(1, Math.ceil(resultado.total / POR_PAGINA))
      if (pagina > paginas) irParaPagina(paginas)
    }
  }, [carregando, resultado, pagina])

  if (!usuario) return null
  const usuarioId = usuario.id

  const total = resultado?.total ?? 0
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA))
  const itens = resultado?.itens ?? []
  const primeiro = total === 0 ? 0 : (pagina - 1) * POR_PAGINA + 1
  const ultimo = Math.min(pagina * POR_PAGINA, total)
  const locaisNaPagina = new Set(itens.map((item) => item.local_atendimento)).size
  const equipeNaPagina = new Set([
    ...itens.map((item) => item.medico),
    ...itens.map((item) => item.assistente),
  ]).size
  const paramsRelatorio = filtrosParaUrl(filtros)
  const linkRelatorio = paramsRelatorio.toString()
    ? `/relatorios?${paramsRelatorio.toString()}`
    : '/relatorios'
  const paramsAtuais = filtrosParaUrl(filtros, pagina).toString()
  const retorno = paramsAtuais
    ? `/procedimentos?${paramsAtuais}`
    : '/procedimentos'
  const emitidoEm = formatarDataHora(atualizadoEm.toISOString()).replace(
    ',',
    ' às',
  )
  const semFiltros =
    !filtros.busca &&
    !filtros.local &&
    !filtros.medico &&
    !filtros.assistente &&
    !filtros.incluirCancelados
  const filtroResumo = semFiltros
    ? 'Todos os locais e médicos'
    : [
        filtros.local || 'Todos os locais',
        filtros.medico || 'Todos os médicos',
        filtros.assistente || 'Todos os assistentes',
        filtros.busca ? `Paciente: ${filtros.busca}` : null,
        filtros.incluirCancelados ? 'Inclui cancelados' : null,
      ]
        .filter(Boolean)
        .join(' · ')

  async function confirmarCancelamento() {
    if (!cancelando || processandoId) return
    setProcessandoId(cancelando.id)
    try {
      await repositorio.cancelar(cancelando.id, usuarioId)
      notificar('Procedimento cancelado. O registro permanece no histórico.', 'sucesso')
      setCancelando(null)
      setVersao((atual) => atual + 1)
    } catch (falha) {
      notificar(mensagemDeErro(falha), 'erro')
    } finally {
      setProcessandoId(null)
    }
  }

  async function restaurar(procedimento: Procedimento) {
    if (processandoId) return
    setProcessandoId(procedimento.id)
    try {
      await repositorio.restaurar(procedimento.id, usuarioId)
      notificar('Procedimento restaurado com sucesso.', 'sucesso')
      setVersao((atual) => atual + 1)
    } catch (falha) {
      notificar(mensagemDeErro(falha), 'erro')
    } finally {
      setProcessandoId(null)
    }
  }

  return (
    <div>
      <CabecalhoPagina
        contexto="Procedimentos"
        descricao="Registre, edite e acompanhe os atendimentos de Plasma Rico em Plaquetas."
      >
        <Link to={linkRelatorio} className={classesBotao('secundario')}>
          <FileBarChart2 className="h-4 w-4" aria-hidden />
          Ver relatório
        </Link>
        <Link
          to="/procedimentos/novo"
          state={{ retorno }}
          className={classesBotao('primario')}
        >
          <Plus className="h-4 w-4" aria-hidden />
          Novo procedimento
        </Link>
      </CabecalhoPagina>

      <div className="nao-imprimir mb-5">
        <AvisoSensivel compacto />
      </div>

      <div className="nao-imprimir mb-5">
        <FiltrosProcedimentos
          filtros={filtros}
          busca={busca}
          opcoes={opcoes}
          aoMudarBusca={definirBusca}
          aoMudar={atualizar}
          aoLimpar={limpar}
        />
      </div>

      <div className="documento-relatorio mx-auto w-full max-w-[1200px] overflow-hidden rounded-2xl border border-porcelana-200 bg-white shadow-[0_18px_50px_-38px_rgba(11,29,42,0.45)]">
        <div className="barra-documento h-1.5 bg-tinta-950" aria-hidden />

        {/* Cabeçalho do documento — mesmo padrão institucional do relatório */}
        <header className="px-6 pb-4 pt-7 sm:px-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex shrink-0 items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-marca-50 to-[#F2E2C2] ring-1 ring-marca-300/70">
                <IconePRP className="h-8 w-6" />
              </span>
              <div>
                <p className="font-display text-[23px] font-extrabold leading-none tracking-tight text-tinta-950">
                  VM<span className="text-marca-600">clínica</span>
                </p>
                <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.24em] text-tinta-400">
                  Ortopedia e Reabilitação
                </p>
              </div>
            </div>

            <div
              className="hidden h-12 w-px shrink-0 bg-porcelana-300 sm:block"
              aria-hidden
            />

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[22px] font-extrabold uppercase leading-tight tracking-tight text-tinta-950 sm:text-[24px]">
                Controle de Procedimentos - PRP
              </h2>
              <p className="mt-1 text-[11px] font-medium text-tinta-500">
                Terapia de Plasma Rico em Plaquetas | Registro Operacional
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] ${
                  filtros.incluirCancelados
                    ? 'border-vinho-200 bg-vinho-50 text-vinho-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    filtros.incluirCancelados ? 'bg-vinho-500' : 'bg-emerald-500'
                  }`}
                  aria-hidden
                />
                {filtros.incluirCancelados ? 'Inclui cancelados' : 'Somente ativos'}
              </span>
              <span className="text-[9px] font-medium tabular-nums text-tinta-400">
                {carregando && !resultado
                  ? 'Carregando registros…'
                  : `${total} registro${total === 1 ? '' : 's'} no recorte`}
              </span>
            </div>
          </div>
        </header>

        {/* Faixa de metadados */}
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-tinta-900/15 px-6 py-3 text-[10.5px] sm:px-9">
          <div className="flex items-baseline gap-1.5">
            <dt className="font-bold text-tinta-900">Período:</dt>
            <dd className="text-tinta-700">{descreverPeriodo(filtros)}</dd>
          </div>
          <span
            className="hidden h-4 w-px bg-tinta-900/15 sm:block"
            aria-hidden
          />
          <div className="flex items-baseline gap-1.5">
            <dt className="font-bold text-tinta-900">Atualizado em:</dt>
            <dd className="tabular-nums text-tinta-700">{emitidoEm}</dd>
          </div>
          <span
            className="hidden h-4 w-px bg-tinta-900/15 sm:block"
            aria-hidden
          />
          <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
            <dt className="shrink-0 font-bold text-tinta-900">Filtro:</dt>
            <dd className="min-w-0 text-tinta-700">{filtroResumo}</dd>
          </div>
          <span
            className="hidden h-4 w-px bg-tinta-900/15 sm:block"
            aria-hidden
          />
          <div className="flex items-baseline gap-1.5">
            <dt className="font-bold text-tinta-900">Página:</dt>
            <dd className="tabular-nums text-tinta-700">
              {pagina} de {totalPaginas}
            </dd>
          </div>
        </dl>

        <div className="px-6 pt-6 sm:px-9">
          <MetricasProcedimentos
            total={total}
            exibidos={itens.length}
            pagina={pagina}
            totalPaginas={totalPaginas}
            locais={locaisNaPagina}
            equipe={equipeNaPagina}
          />

          <p className="mt-3 text-[10px] text-tinta-400 min-[1440px]:hidden">
            Deslize horizontalmente para ver todas as colunas.
          </p>

          <div className="mt-5 overflow-x-auto">
            {carregando && !resultado ? (
              <EsqueletoTabela />
            ) : erro ? (
              <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
                <p className="max-w-md text-sm text-tinta-600">{erro}</p>
                <Botao
                  variante="secundario"
                  onClick={() => setVersao((atual) => atual + 1)}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden />
                  Tentar novamente
                </Botao>
              </div>
            ) : itens.length === 0 ? (
              <EstadoVazio
                icone={<ClipboardX className="h-6 w-6" aria-hidden />}
                titulo="Nenhum procedimento encontrado"
                descricao={
                  filtros.busca ||
                  filtros.de ||
                  filtros.ate ||
                  filtros.local ||
                  filtros.medico ||
                  filtros.assistente
                    ? 'Tente ajustar os filtros ou limpar a busca para ver outros registros.'
                    : 'Comece cadastrando o primeiro procedimento de PRP da clínica.'
                }
              >
                {(filtros.busca ||
                  filtros.de ||
                  filtros.ate ||
                  filtros.local ||
                  filtros.medico ||
                  filtros.assistente) && (
                  <Botao variante="secundario" onClick={limpar}>
                    Limpar filtros
                  </Botao>
                )}
                <Link
                  to="/procedimentos/novo"
                  state={{ retorno }}
                  className={classesBotao('primario')}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Novo procedimento
                </Link>
              </EstadoVazio>
            ) : (
              <div className={carregando ? 'opacity-60 transition' : ''}>
                <TabelaProcedimentos
                  procedimentos={itens}
                  usuario={usuario}
                  retorno={retorno}
                  processandoId={processandoId}
                  aoCancelar={setCancelando}
                  aoRestaurar={restaurar}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-porcelana-200 bg-porcelana-50/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-9">
          <p className="text-xs text-tinta-500">
            {total === 0
              ? 'Nenhum registro para exibir'
              : `Exibindo ${primeiro}–${ultimo} de ${total}`}
          </p>
          <div className="flex items-center gap-2">
            <Botao
              variante="secundario"
              tamanho="sm"
              disabled={pagina <= 1 || carregando}
              onClick={() => irParaPagina(pagina - 1)}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Anterior
            </Botao>
            <span className="rounded-lg border border-porcelana-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold tabular-nums text-tinta-600">
              {pagina} / {totalPaginas}
            </span>
            <Botao
              variante="secundario"
              tamanho="sm"
              disabled={pagina >= totalPaginas || carregando}
              onClick={() => irParaPagina(pagina + 1)}
            >
              Próxima
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Botao>
          </div>
        </div>

        <footer className="border-t border-porcelana-200 px-6 py-4 text-center text-[9px] leading-relaxed text-tinta-400 sm:px-9">
          VMclínica Ortopedia &amp; Reabilitação · Sistema Procedimento PRP ·
          Listagem operacional sujeita a auditoria · Dados protegidos pela
          LGPD.
        </footer>
      </div>

      <ModalConfirmacao
        aberto={Boolean(cancelando)}
        titulo="Cancelar procedimento?"
        descricao={
          cancelando ? (
            <>
              O procedimento de <strong>{cancelando.nome_paciente}</strong> em{' '}
              <strong>
                {formatarData(cancelando.data)} às{' '}
                {formatarHorario(cancelando.horario)}
              </strong>{' '}
              será marcado como cancelado. O registro{' '}
              <strong>não será apagado</strong>: permanece no histórico para
              auditoria e pode ser restaurado depois.
            </>
          ) : null
        }
        rotuloConfirmar="Cancelar procedimento"
        processando={Boolean(processandoId)}
        aoFechar={() => {
          if (!processandoId) setCancelando(null)
        }}
        aoConfirmar={confirmarCancelamento}
      />
    </div>
  )
}
