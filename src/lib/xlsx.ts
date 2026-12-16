/**
 * Geração de XLSX sem dependências pesadas.
 *
 * Um arquivo .xlsx é um ZIP com partes XML. Montamos um pacote mínimo, mas
 * válido, com duas planilhas: "Relatório" (metadados, tabela e resumos) e
 * "Resumos" (contagens por local, médico e assistente).
 *
 * Todas as células de texto usam `inlineStr`, portanto valores iniciados por
 * "=", "+", "-" ou "@" permanecem texto e não viram fórmulas.
 */
import { strToU8, zipSync } from 'fflate'
import type { Procedimento } from './tipos'
import type { MetaRelatorio } from './exportacao'
import { agruparPor } from './agrupamentos'
import { descreverFiltros, descreverPeriodo } from './filtros'
import {
  formatarData,
  formatarDataHora,
  formatarHorario,
  percentual,
} from './formatadores'

interface Celula {
  valor: string | number
  estilo: number
}

type Linha = Celula[]

const COLUNAS_RELATORIO = 8
const COLUNAS_RESUMO = 3

/* Estilos definidos em xl/styles.xml */
const ESTILO = {
  texto: 0,
  negrito: 1,
  titulo: 2,
  sobretitulo: 3,
  cabecalho: 4,
  secao: 5,
  corpo: 6,
  numero: 7,
} as const

function letraColuna(indice: number): string {
  let letra = ''
  let numero = indice + 1
  while (numero > 0) {
    const resto = (numero - 1) % 26
    letra = String.fromCharCode(65 + resto) + letra
    numero = Math.floor((numero - 1) / 26)
  }
  return letra
}

function escaparXml(valor: string): string {
  return valor
    // Caracteres de controle não são válidos em XML 1.0.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function celulaXml(celula: Celula, coluna: number, linha: number): string {
  const referencia = `${letraColuna(coluna)}${linha}`
  if (typeof celula.valor === 'number') {
    return `<c r="${referencia}" s="${celula.estilo}"><v>${celula.valor}</v></c>`
  }
  const texto = escaparXml(celula.valor)
  return `<c r="${referencia}" s="${celula.estilo}" t="inlineStr"><is><t xml:space="preserve">${texto}</t></is></c>`
}

interface Planilha {
  linhas: Linha[]
  larguras: number[]
  mesclagens: string[]
  alturaTitulo?: number
}

function montarFolha(planilha: Planilha, totalColunas: number): string {
  const totalLinhas = Math.max(planilha.linhas.length, 1)
  const dimensao = `A1:${letraColuna(totalColunas - 1)}${totalLinhas}`

  const linhas = planilha.linhas
    .map((linha, indice) => {
      const numero = indice + 1
      const altura = indice === 0 && planilha.alturaTitulo
        ? ` ht="${planilha.alturaTitulo}" customHeight="1"`
        : ''
      const celulas = linha
        .map((celula, coluna) => celulaXml(celula, coluna, numero))
        .join('')
      return `<row r="${numero}"${altura}>${celulas}</row>`
    })
    .join('')

  const colunas = planilha.larguras
    .map(
      (largura, indice) =>
        `<col min="${indice + 1}" max="${indice + 1}" width="${largura}" customWidth="1"/>`,
    )
    .join('')

  const mesclagens = planilha.mesclagens.length
    ? `<mergeCells count="${planilha.mesclagens.length}">${planilha.mesclagens
        .map((referencia) => `<mergeCell ref="${referencia}"/>`)
        .join('')}</mergeCells>`
    : ''

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<dimension ref="${dimensao}"/>
<sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${colunas}</cols>
<sheetData>${linhas}</sheetData>
${mesclagens}
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
<pageSetup orientation="landscape" paperSize="9"/>
</worksheet>`
}

function estiloDe(valor: string | number, padrao: number = ESTILO.corpo): Celula {
  return { valor, estilo: padrao }
}

function linhaMesclada(
  planilha: Planilha,
  valor: string,
  estilo: number,
  totalColunas: number,
): void {
  const numero = planilha.linhas.length + 1
  planilha.linhas.push([estiloDe(valor, estilo)])
  planilha.mesclagens.push(
    `A${numero}:${letraColuna(totalColunas - 1)}${numero}`,
  )
}

function linhaVazia(planilha: Planilha): void {
  planilha.linhas.push([])
}

function montarRelatorio(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): Planilha {
  const planilha: Planilha = {
    linhas: [],
    larguras: [12, 9, 30, 24, 22, 20, 46, 12],
    mesclagens: [],
    alturaTitulo: 24,
  }

  linhaMesclada(
    planilha,
    'PROCEDIMENTO PRP',
    ESTILO.titulo,
    COLUNAS_RELATORIO,
  )
  linhaMesclada(
    planilha,
    'Plasma Rico em Plaquetas · VMclínica Ortopedia e Reabilitação',
    ESTILO.sobretitulo,
    COLUNAS_RELATORIO,
  )
  linhaVazia(planilha)

  const metadados: [string, string | number][] = [
    ['Período', descreverPeriodo(meta.filtros)],
    ['Filtros', descreverFiltros(meta.filtros).join(' | ') || 'Nenhum filtro'],
    ['Gerado em', formatarDataHora(meta.geradoEm.toISOString())],
    ['Gerado por', meta.usuarioNome],
    ['Total de registros', procedimentos.length],
  ]

  for (const [rotulo, valor] of metadados) {
    const numero = planilha.linhas.length + 1
    planilha.linhas.push([
      estiloDe(rotulo, ESTILO.negrito),
      estiloDe(valor, typeof valor === 'number' ? ESTILO.numero : ESTILO.corpo),
    ])
    planilha.mesclagens.push(`B${numero}:H${numero}`)
  }

  linhaVazia(planilha)

  planilha.linhas.push(
    [
      'Data',
      'Horário',
      'Paciente',
      'Local de Atendimento',
      'Médico',
      'Assistente',
      'Anotações',
      'Status',
    ].map((valor) => estiloDe(valor, ESTILO.cabecalho)),
  )

  for (const procedimento of procedimentos) {
    planilha.linhas.push([
      estiloDe(formatarData(procedimento.data)),
      estiloDe(formatarHorario(procedimento.horario)),
      estiloDe(procedimento.nome_paciente, ESTILO.negrito),
      estiloDe(procedimento.local_atendimento),
      estiloDe(procedimento.medico),
      estiloDe(procedimento.assistente),
      estiloDe(procedimento.anotacoes ?? ''),
      estiloDe(procedimento.status === 'ativo' ? 'Ativo' : 'Cancelado'),
    ])
  }

  const blocos: {
    titulo: string
    campo: 'local_atendimento' | 'medico' | 'assistente'
  }[] = [
    {
      titulo: 'RESUMO POR LOCAL DE ATENDIMENTO',
      campo: 'local_atendimento',
    },
    { titulo: 'RESUMO POR MÉDICO', campo: 'medico' },
    { titulo: 'RESUMO POR ASSISTENTE', campo: 'assistente' },
  ]

  for (const bloco of blocos) {
    linhaVazia(planilha)
    linhaMesclada(
      planilha,
      bloco.titulo,
      ESTILO.secao,
      COLUNAS_RELATORIO,
    )
    planilha.linhas.push([
      estiloDe('Descrição', ESTILO.cabecalho),
      estiloDe('Quantidade', ESTILO.cabecalho),
    ])
    for (const grupo of agruparPor(procedimentos, bloco.campo)) {
      planilha.linhas.push([
        estiloDe(grupo.rotulo),
        estiloDe(grupo.quantidade, ESTILO.numero),
      ])
    }
  }

  return planilha
}

function montarResumos(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): Planilha {
  const planilha: Planilha = {
    linhas: [],
    larguras: [42, 12, 12],
    mesclagens: [],
    alturaTitulo: 24,
  }

  linhaMesclada(
    planilha,
    'RESUMOS CONSOLIDADOS',
    ESTILO.titulo,
    COLUNAS_RESUMO,
  )
  linhaMesclada(
    planilha,
    `Período: ${descreverPeriodo(meta.filtros)} · Total: ${procedimentos.length}`,
    ESTILO.sobretitulo,
    COLUNAS_RESUMO,
  )

  const blocos: {
    titulo: string
    campo: 'local_atendimento' | 'medico' | 'assistente'
  }[] = [
    { titulo: 'POR LOCAL DE ATENDIMENTO', campo: 'local_atendimento' },
    { titulo: 'POR MÉDICO', campo: 'medico' },
    { titulo: 'POR ASSISTENTE / EQUIPE', campo: 'assistente' },
  ]

  for (const bloco of blocos) {
    linhaVazia(planilha)
    linhaMesclada(planilha, bloco.titulo, ESTILO.secao, COLUNAS_RESUMO)
    planilha.linhas.push([
      estiloDe('Descrição', ESTILO.cabecalho),
      estiloDe('Quantidade', ESTILO.cabecalho),
      estiloDe('Percentual', ESTILO.cabecalho),
    ])
    for (const grupo of agruparPor(procedimentos, bloco.campo)) {
      planilha.linhas.push([
        estiloDe(grupo.rotulo),
        estiloDe(grupo.quantidade, ESTILO.numero),
        estiloDe(percentual(grupo.quantidade, procedimentos.length), ESTILO.numero),
      ])
    }
  }

  return planilha
}

function estilosXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="5">
<font><sz val="10"/><color rgb="FF10212E"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="10"/><color rgb="FF10212E"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="16"/><color rgb="FF0B1D2A"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="9"/><color rgb="FF8B5C25"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="5">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF0B1D2A"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF5EFE3"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFBF7ED"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top/><bottom style="thin"><color rgb="FFD9C9A8"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="8">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="right" vertical="top"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`
}

function tiposConteudoXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`
}

function relacoesRaizXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`
}

function livroXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>
<sheet name="Relatório" sheetId="1" r:id="rId1"/>
<sheet name="Resumos" sheetId="2" r:id="rId2"/>
</sheets>
</workbook>`
}

function relacoesLivroXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
}

function propriedadesXml(meta: MetaRelatorio): {
  core: string
  app: string
} {
  const data = meta.geradoEm.toISOString()
  return {
    core: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>Procedimento PRP — Relatório de procedimentos</dc:title>
<dc:creator>PROCEDIMENTO PRP · VMclínica</dc:creator>
<cp:lastModifiedBy>PROCEDIMENTO PRP · VMclínica</cp:lastModifiedBy>
<dcterms:created xsi:type="dcterms:W3CDTF">${data}</dcterms:created>
<dcterms:modified xsi:type="dcterms:W3CDTF">${data}</dcterms:modified>
</cp:coreProperties>`,
    app: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
<Application>PROCEDIMENTO PRP</Application>
<Company>VMclínica Ortopedia e Reabilitação</Company>
</Properties>`,
  }
}

export function gerarXlsx(
  procedimentos: Procedimento[],
  meta: MetaRelatorio,
): Uint8Array {
  const relatorio = montarFolha(montarRelatorio(procedimentos, meta), COLUNAS_RELATORIO)
  const resumos = montarFolha(montarResumos(procedimentos, meta), COLUNAS_RESUMO)
  const propriedades = propriedadesXml(meta)

  return zipSync(
    {
      '[Content_Types].xml': strToU8(tiposConteudoXml()),
      '_rels/.rels': strToU8(relacoesRaizXml()),
      'docProps/core.xml': strToU8(propriedades.core),
      'docProps/app.xml': strToU8(propriedades.app),
      'xl/workbook.xml': strToU8(livroXml()),
      'xl/_rels/workbook.xml.rels': strToU8(relacoesLivroXml()),
      'xl/styles.xml': strToU8(estilosXml()),
      'xl/worksheets/sheet1.xml': strToU8(relatorio),
      'xl/worksheets/sheet2.xml': strToU8(resumos),
    },
    { level: 6 },
  )
}
