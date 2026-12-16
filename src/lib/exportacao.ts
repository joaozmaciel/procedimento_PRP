/**
 * Exportação de relatórios.
 *
 * CSV:
 *  - separador ";" e BOM UTF-8 para abrir corretamente no Excel pt-BR;
 *  - metadados (período, filtros, data de geração) no topo;
 *  - resumo agrupado no final;
 *  - proteção contra "CSV injection": campos que começam com =, +, -, @ são
 *    prefixados com apóstrofo, evitando execução de fórmulas maliciosas.
 *
 * PDF:
 *  - usamos a impressão nativa do navegador ("Salvar como PDF") com um layout
 *    de impressão dedicado, sem menus, filtros ou botões.
 *
 * XLSX:
 *  - pacote Open XML gerado localmente (src/lib/xlsx.ts), com duas abas:
 *    relatório detalhado e resumos consolidados.
 */
import type { FiltrosProcedimento, Procedimento } from './tipos'
import { descreverFiltros, descreverPeriodo } from './filtros'
import { agruparPor } from './agrupamentos'
import {
  formatarData,
  formatarDataHora,
  formatarHorario,
  nomeArquivoRelatorio,
} from './formatadores'
import { gerarXlsx } from './xlsx'

export interface MetaRelatorio {
  filtros: FiltrosProcedimento
  usuarioNome: string
  geradoEm: Date
}

/** Impede que células iniciadas por caracteres de fórmula sejam interpretadas. */
function protegerFormula(valor: string): string {
  if (/^\s*[=+\-@]/.test(valor) || /^[\t\r]/.test(valor)) return `'${valor}`
  return valor
}

function campoCsv(valor: string | number | null | undefined): string {
  const texto = protegerFormula(String(valor ?? ''))
  return `"${texto.replace(/"/g, '""')}"`
}

function linhaCsv(campos: (string | number | null | undefined)[]): string {
  return campos.map(campoCsv).join(';')
}

function linhasMetadados(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): string[] {
  return [
    linhaCsv(['PROCEDIMENTO PRP — RELATÓRIO DE PROCEDIMENTOS']),
    linhaCsv(['Período', descreverPeriodo(meta.filtros)]),
    linhaCsv(['Filtros', descreverFiltros(meta.filtros).join(' | ')]),
    linhaCsv(['Gerado em', formatarDataHora(meta.geradoEm.toISOString())]),
    linhaCsv(['Gerado por', meta.usuarioNome]),
    linhaCsv(['Total de registros', procedimentos.length]),
    linhaCsv(['Documento confidencial — contém dados pessoais (LGPD)']),
  ]
}

function blocoResumo(
  titulo: string,
  campo: 'local_atendimento' | 'medico' | 'assistente',
  procedimentos: Procedimento[],
): string[] {
  const grupos = agruparPor(procedimentos, campo)
  return [
    '',
    linhaCsv([titulo]),
    linhaCsv(['Descrição', 'Quantidade']),
    ...grupos.map((grupo) => linhaCsv([grupo.rotulo, grupo.quantidade])),
  ]
}

export function gerarCsv(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): string {
  const cabecalho = linhaCsv([
    'Data',
    'Horário',
    'Paciente',
    'Local de atendimento',
    'Médico',
    'Assistente',
    'Status',
    'Anotações',
  ])

  const registros = procedimentos.map((procedimento) =>
    linhaCsv([
      formatarData(procedimento.data),
      formatarHorario(procedimento.horario),
      procedimento.nome_paciente,
      procedimento.local_atendimento,
      procedimento.medico,
      procedimento.assistente,
      procedimento.status === 'ativo' ? 'Ativo' : 'Cancelado',
      procedimento.anotacoes ?? '',
    ]),
  )

  const linhas = [
    ...linhasMetadados(procedimentos, meta),
    '',
    cabecalho,
    ...registros,
    ...blocoResumo('RESUMO POR LOCAL DE ATENDIMENTO', 'local_atendimento', procedimentos),
    ...blocoResumo('RESUMO POR MÉDICO', 'medico', procedimentos),
    ...blocoResumo('RESUMO POR ASSISTENTE', 'assistente', procedimentos),
  ]

  // BOM garante acentuação correta no Excel/Windows.
  return `\uFEFF${linhas.join('\r\n')}`
}

function baixarBlob(nome: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function baixarArquivo(nome: string, conteudo: string, tipo: string): void {
  baixarBlob(nome, new Blob([conteudo], { type: tipo }))
}

export function exportarCsv(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): void {
  baixarArquivo(
    nomeArquivoRelatorio('csv'),
    gerarCsv(procedimentos, meta),
    'text/csv;charset=utf-8',
  )
}

/** Gera uma pasta de trabalho XLSX com relatório + resumos consolidados. */
export function exportarXlsx(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): void {
  const arquivo = gerarXlsx(procedimentos, meta)
  const copia = new Uint8Array(arquivo)
  baixarBlob(
    nomeArquivoRelatorio('xlsx'),
    new Blob([copia], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
}

/** Abre a caixa de impressão; o usuário escolhe "Salvar como PDF". */
export function imprimirRelatorio(): void {
  const tituloOriginal = document.title
  document.title = `Procedimento PRP — Relatório ${new Date().toLocaleDateString('pt-BR')}`
  window.print()
  window.setTimeout(() => {
    document.title = tituloOriginal
  }, 1000)
}
