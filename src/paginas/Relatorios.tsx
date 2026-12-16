import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  FileDown,
  FileSearch,
  FileSpreadsheet,
  Printer,
  RefreshCw,
} from 'lucide-react'
import { useAutenticacao } from '../contexto/Autenticacao'
import { useAvisos } from '../contexto/Avisos'
import { useFiltrosProcedimento } from '../ganchos/useFiltrosProcedimento'
import { repositorio } from '../lib/dados/repositorio'
import type {
  FormatoExportacao,
  OpcoesFiltros,
  Procedimento,
} from '../lib/tipos'
import { descreverPeriodo, filtrosParaUrl } from '../lib/filtros'
import { resumirRelatorio } from '../lib/agrupamentos'
import {
  exportarCsv,
  exportarXlsx,
  imprimirRelatorio,
  type MetaRelatorio,
} from '../lib/exportacao'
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
import { EstadoVazio, Girando } from '../componentes/ui/Carregando'
import { FiltrosProcedimentos } from '../componentes/FiltrosProcedimentos'
import {
  CartoesResumo,
  PainelAgrupamentos,
} from '../componentes/ResumoRelatorio'
import { ModalExportacao } from '../componentes/ModalExportacao'

const OPCOES_VAZIAS: OpcoesFiltros = {
  locais: [],
  medicos: [],
  assistentes: [],
}

type AbaAgrupamento = 'local' | 'medico' | 'assistente'

export function PaginaRelatorios() {
  const { usuario } = useAutenticacao()
  const { notificar } = useAvisos()
  const { filtros, busca, definirBusca, atualizar, limpar } =
    useFiltrosProcedimento()

  const [opcoes, setOpcoes] = useState<OpcoesFiltros>(OPCOES_VAZIAS)
  const [linhas, setLinhas] = useState<Procedimento[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)
  const [aba, setAba] = useState<AbaAgrupamento>('local')
  const [formato, setFormato] = useState<FormatoExportacao | null>(null)
  const [exportando, setExportando] = useState(false)
  const [geradoEm, setGeradoEm] = useState(new Date())

  const chaveFiltros = JSON.stringify(filtros)
  const resumo = useMemo(() => resumirRelatorio(linhas), [linhas])

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro('')

    repositorio
      .listarTodos(filtros)
      .then((resposta) => {
        if (!ativo) return
        setLinhas(resposta)
        setGeradoEm(new Date())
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
  }, [chaveFiltros, versao])

  useEffect(() => {
    let ativo = true
    repositorio
      .opcoes()
      .then((resposta) => {
        if (ativo) setOpcoes(resposta)
      })
      .catch((falha) => console.warn('Falha ao carregar opções:', falha))
    return () => {
      ativo = false
    }
  }, [versao])

  if (!usuario) return null

  const meta: MetaRelatorio = {
    filtros,
    usuarioNome: usuario.nome,
    geradoEm,
  }
  const paramsFiltros = filtrosParaUrl(filtros).toString()
  const linkLista = paramsFiltros
    ? `/procedimentos?${paramsFiltros}`
    : '/procedimentos'
  const semDados = !carregando && !erro && linhas.length === 0
  const exportacaoDesabilitada = carregando || Boolean(erro) || linhas.length === 0
  const emitidoEm = formatarDataHora(geradoEm.toISOString()).replace(',', ' às')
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
  const paginasDocumento = Math.max(1, Math.ceil(linhas.length / 18))

  async function confirmarExportacao(finalidade: string) {
    if (!formato || exportando) return
    setExportando(true)
    try {
      // A auditoria é registrada ANTES de liberar o arquivo: se falhar,
      // a exportação é bloqueada (fail-closed).
      await repositorio.registrarExportacao(
        {
          formato,
          total_registros: linhas.length,
          filtros,
          finalidade,
        },
        usuario!.id,
      )

      if (formato === 'csv') {
        exportarCsv(linhas, meta)
        notificar('Arquivo CSV gerado com sucesso.', 'sucesso')
        setFormato(null)
      } else if (formato === 'xlsx') {
        exportarXlsx(linhas, meta)
        notificar('Planilha XLSX gerada com sucesso.', 'sucesso')
        setFormato(null)
      } else {
        setFormato(null)
        window.setTimeout(() => imprimirRelatorio(), 300)
        notificar('Abrindo a janela de impressão. Escolha “Salvar como PDF”.', 'info')
      }
    } catch (falha) {
      notificar(
        `Não foi possível exportar: ${mensagemDeErro(falha)}`,
        'erro',
      )
    } finally {
      setExportando(false)
    }
  }

  return (
    <div>
      <CabecalhoPagina
        contexto="Relatórios"
        descricao="Consolidado dos atendimentos conforme os filtros ativos, com totais e agrupamentos."
      >
        <Link to={linkLista} className={classesBotao('fantasma')}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Procedimentos
        </Link>
        <Botao
          variante="secundario"
          onClick={() => setFormato('csv')}
          disabled={exportacaoDesabilitada}
        >
          <FileDown className="h-4 w-4" aria-hidden />
          CSV
        </Botao>
        <Botao
          variante="secundario"
          onClick={() => setFormato('xlsx')}
          disabled={exportacaoDesabilitada}
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden />
          XLSX
        </Botao>
        <Botao
          variante="ouro"
          onClick={() => setFormato('pdf')}
          disabled={exportacaoDesabilitada}
        >
          <Printer className="h-4 w-4" aria-hidden />
          PDF
        </Botao>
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

      <div className="documento-relatorio mx-auto w-full max-w-[920px] overflow-hidden rounded-2xl border border-porcelana-200 bg-white shadow-[0_18px_50px_-38px_rgba(11,29,42,0.45)]">
        <div className="barra-documento h-1.5 bg-tinta-950" aria-hidden />

        {/* Cabeçalho do documento — visível na tela e no PDF */}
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

            <div className="min-w-0">
              <h2 className="font-display text-[22px] font-extrabold uppercase leading-tight tracking-tight text-tinta-950 sm:text-[24px] print:text-[18px]">
                Relatório de Procedimentos - PRP
              </h2>
              <p className="mt-1 text-[11px] font-medium text-tinta-500">
                Terapia de Plasma Rico em Plaquetas | Controle Operacional
              </p>
            </div>
          </div>
        </header>

        {/* Faixa de metadados */}
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-tinta-900/15 px-6 py-3 text-[10.5px] sm:px-9 print:gap-x-4 print:py-2 print:text-[8px]">
          <div className="flex items-baseline gap-1.5">
            <dt className="font-bold text-tinta-900">Período:</dt>
            <dd className="text-tinta-700">{descreverPeriodo(filtros)}</dd>
          </div>
          <span
            className="hidden h-4 w-px bg-tinta-900/15 sm:block"
            aria-hidden
          />
          <div className="flex items-baseline gap-1.5">
            <dt className="font-bold text-tinta-900">Emitido em:</dt>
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
              1 de {paginasDocumento}
            </dd>
          </div>
        </dl>

        {carregando ? (
          <div className="flex min-h-[38vh] flex-col items-center justify-center gap-3 text-sm text-tinta-500">
            <Girando className="h-6 w-6 text-marca-600" />
            Consolidando o relatório…
          </div>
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
        ) : semDados ? (
          <EstadoVazio
            icone={<FileSearch className="h-6 w-6" aria-hidden />}
            titulo="Nenhum procedimento para relatar"
            descricao="Não há registros que correspondam aos filtros atuais. Ajuste o período, o paciente ou os demais filtros."
          >
            <Botao variante="secundario" onClick={limpar}>
              Limpar filtros
            </Botao>
            <Link to="/procedimentos/novo" className={classesBotao('primario')}>
              Novo procedimento
            </Link>
          </EstadoVazio>
        ) : (
          <>
            <div className="px-6 pt-6 sm:px-9">
              <CartoesResumo resumo={resumo} />

              <p className="mt-3 text-[10px] text-tinta-400 lg:hidden print:hidden">
                Deslize horizontalmente para ver todas as colunas.
              </p>

              <div className="mt-5 overflow-x-auto print:mt-4 print:overflow-visible">
                <table className="tabela-relatorio w-full min-w-[720px] table-fixed border-collapse text-left">
                  <caption className="sr-only">
                    Relatório detalhado de procedimentos de PRP
                  </caption>
                  <colgroup>
                    <col className="w-[13%]" />
                    <col className="w-[17%]" />
                    <col className="w-[20%]" />
                    <col className="w-[17%]" />
                    <col className="w-[14%]" />
                    <col className="w-[19%]" />
                  </colgroup>
                  <thead>
                    <tr className="bg-tinta-950 text-white">
                      <th
                        scope="col"
                        className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
                      >
                        Data / Hora
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
                      >
                        Paciente
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
                      >
                        Local de Atendimento
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
                      >
                        Médico
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
                      >
                        Assistente
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
                      >
                        Anotações
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {linhas.map((procedimento) => (
                      <tr
                        key={procedimento.id}
                        className={`border-b border-[#DCE5EA] last:border-0 ${
                          procedimento.status === 'cancelado'
                            ? 'bg-vinho-50/50 print:bg-[#FBF0F2]'
                            : 'even:bg-[#F1F6F9]'
                        }`}
                      >
                        <td className="whitespace-nowrap px-3 py-3 align-middle text-[10.5px] font-semibold tabular-nums text-tinta-900 print:py-[4px] print:text-[8px]">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{formatarData(procedimento.data).slice(0, 5)}</span>
                            <span className="font-normal text-tinta-300">|</span>
                            <span className="font-medium text-tinta-600">
                              {formatarHorario(procedimento.horario)}
                            </span>
                          </span>
                        </td>
                        <td className="break-words px-3 py-3 align-middle text-[10.5px] font-semibold leading-snug text-tinta-950 print:py-[4px] print:text-[8px]">
                          {procedimento.nome_paciente}
                          {procedimento.status === 'cancelado' && (
                            <span className="mt-1 block w-fit rounded-full bg-vinho-50 px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-wide text-vinho-700 ring-1 ring-vinho-200 print:text-[6.5px]">
                              Cancelado
                            </span>
                          )}
                        </td>
                        <td className="break-words px-3 py-3 align-middle text-[10px] leading-snug text-tinta-600 print:py-[4px] print:text-[8px]">
                          {procedimento.local_atendimento}
                        </td>
                        <td className="break-words px-3 py-3 align-middle text-[10px] leading-snug text-tinta-600 print:py-[4px] print:text-[8px]">
                          {procedimento.medico}
                        </td>
                        <td className="break-words px-3 py-3 align-middle text-[10px] leading-snug text-tinta-600 print:py-[4px] print:text-[8px]">
                          {procedimento.assistente}
                        </td>
                        <td className="break-words px-3 py-3 align-middle text-[10px] leading-snug text-tinta-600 print:py-[4px] print:text-[8px]">
                          {procedimento.anotacoes ? (
                            <span className="block line-clamp-3 print:line-clamp-none">
                              {procedimento.anotacoes}
                            </span>
                          ) : (
                            <span className="text-tinta-300">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Assinaturas — visíveis na tela e no PDF */}
              <section className="rodape-relatorio mt-10 pb-6 print:mt-4 print:pb-1">
                <div className="grid grid-cols-2 gap-12 sm:gap-24">
                  <div>
                    <div
                      className="mx-4 h-10 border-b border-tinta-400/70 print:h-5"
                      aria-hidden
                    />
                    <p className="mt-2 text-center text-[10.5px] font-medium text-tinta-800 print:text-[8px]">
                      Responsável Técnico / Médico Coord.
                    </p>
                  </div>
                  <div>
                    <div
                      className="mx-4 h-10 border-b border-tinta-400/70 print:h-5"
                      aria-hidden
                    />
                    <p className="mt-2 text-center text-[10.5px] font-medium text-tinta-800 print:text-[8px]">
                      Coordenação de Enfermagem / Assistência
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <footer className="border-t border-porcelana-200 px-6 py-4 text-center text-[9px] leading-relaxed text-tinta-400 print:py-1.5 print:text-[7.5px]">
              VMclínica Ortopedia &amp; Reabilitação · Sistema Procedimento
              PRP · Documento confidencial gerado em conformidade para arquivo
              clínico · Dados protegidos pela LGPD.
            </footer>
          </>
        )}
      </div>

      {!carregando && !erro && !semDados && (
        <section className="nao-imprimir mx-auto mt-6 w-full max-w-[920px]">
          <div className="mb-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-marca-700">
              Análise
            </p>
            <h2 className="font-display mt-1 text-lg font-extrabold tracking-tight text-tinta-950">
              Visão por agrupamento
            </h2>
            <p className="mt-0.5 text-[12px] text-tinta-500">
              Distribuição dos procedimentos do período por local, médico e
              equipe — disponível apenas na tela.
            </p>
          </div>
          <PainelAgrupamentos resumo={resumo} aba={aba} aoMudarAba={setAba} />
        </section>
      )}

      <ModalExportacao
        aberto={formato !== null}
        formato={formato ?? 'csv'}
        totalRegistros={linhas.length}
        processando={exportando}
        amostra={linhas.slice(0, 3)}
        periodo={descreverPeriodo(filtros)}
        aoFechar={() => {
          if (!exportando) setFormato(null)
        }}
        aoConfirmar={confirmarExportacao}
      />
    </div>
  )
}
