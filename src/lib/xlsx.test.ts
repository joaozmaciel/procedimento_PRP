import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { FILTROS_VAZIOS } from './filtros'
import type { MetaRelatorio } from './exportacao'
import type { Procedimento } from './tipos'
import { gerarXlsx } from './xlsx'

function procedimento(overrides: Partial<Procedimento> = {}): Procedimento {
  return {
    id: '1',
    data: '2026-12-11',
    horario: '09:30:00',
    nome_paciente: 'Ana Beatriz Souza',
    local_atendimento: 'Clínica Vida Plena',
    medico: 'Dra. Helena Martins',
    assistente: 'Camila Rocha',
    anotacoes: 'Sem intercorrências.',
    status: 'ativo',
    cancelado_em: null,
    criado_por: 'u1',
    atualizado_por: 'u1',
    criado_em: '2026-12-01T12:00:00Z',
    atualizado_em: '2026-12-01T12:00:00Z',
    ...overrides,
  }
}

const meta: MetaRelatorio = {
  filtros: { ...FILTROS_VAZIOS, de: '2026-12-01', ate: '2026-12-31' },
  usuarioNome: 'Usuário Teste',
  geradoEm: new Date('2026-12-11T18:00:00-03:00'),
}

function abrir(procedimentos: Procedimento[]) {
  const partes = unzipSync(gerarXlsx(procedimentos, meta))
  const ler = (caminho: string) => {
    const arquivo = partes[caminho]
    if (!arquivo) throw new Error(`Parte ausente no XLSX: ${caminho}`)
    return strFromU8(arquivo)
  }
  return { partes, ler }
}

describe('geração de XLSX', () => {
  it('monta um pacote Open XML com as abas Relatório e Resumos', () => {
    const { partes, ler } = abrir([procedimento()])

    expect(Object.keys(partes).sort()).toEqual(
      [
        '[Content_Types].xml',
        '_rels/.rels',
        'docProps/app.xml',
        'docProps/core.xml',
        'xl/_rels/workbook.xml.rels',
        'xl/styles.xml',
        'xl/workbook.xml',
        'xl/worksheets/sheet1.xml',
        'xl/worksheets/sheet2.xml',
      ].sort(),
    )

    for (const caminho of Object.keys(partes)) {
      expect(ler(caminho).startsWith('<?xml')).toBe(true)
    }

    const livro = ler('xl/workbook.xml')
    expect(livro).toContain('name="Relatório"')
    expect(livro).toContain('name="Resumos"')
  })

  it('inclui metadados, tabela detalhada e resumos', () => {
    const { ler } = abrir([procedimento()])
    const relatorio = ler('xl/worksheets/sheet1.xml')

    expect(relatorio).toContain('PROCEDIMENTO PRP')
    expect(relatorio).toContain('Ana Beatriz Souza')
    expect(relatorio).toContain('Horário')
    expect(relatorio).toContain('Anotações')
    expect(relatorio).toContain('RESUMO POR LOCAL DE ATENDIMENTO')
    expect(relatorio).toContain('RESUMO POR MÉDICO')
    expect(relatorio).toContain('RESUMO POR ASSISTENTE')
    expect(relatorio).toContain('<v>1</v>')
  })

  it('trata texto iniciado por fórmula como inlineStr, sem fórmulas', () => {
    const { ler } = abrir([
      procedimento({
        nome_paciente: '=SOMA(A1:A2)',
        anotacoes: '+1+1',
      }),
    ])
    const relatorio = ler('xl/worksheets/sheet1.xml')

    expect(relatorio).toContain('t="inlineStr"')
    expect(relatorio).toContain('=SOMA(A1:A2)')
    expect(relatorio).toContain('+1+1')
    expect(relatorio).not.toContain('<f>')
  })

  it('calcula percentuais na aba de resumos', () => {
    const { ler } = abrir([
      procedimento(),
      procedimento({ id: '2', nome_paciente: 'Carlos Eduardo Lima' }),
    ])

    expect(ler('xl/worksheets/sheet2.xml')).toContain('100%')
  })
})
