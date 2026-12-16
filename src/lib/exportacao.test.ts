import { describe, expect, it } from 'vitest'
import { FILTROS_VAZIOS } from './filtros'
import { gerarCsv } from './exportacao'
import type { MetaRelatorio } from './exportacao'
import type { Procedimento } from './tipos'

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

describe('geração de CSV', () => {
  it('usa BOM, ponto e vírgula e metadados do relatório', () => {
    const csv = gerarCsv([procedimento()], meta)

    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('"Data";"Horário";"Paciente"')
    expect(csv).toContain('"Período";"01/12/2026 a 31/12/2026"')
    expect(csv).toContain('"Total de registros";"1"')
    expect(csv).toContain('"RESUMO POR MÉDICO"')
    expect(csv).toContain('"Dra. Helena Martins";"1"')
  })

  it('neutraliza fórmulas maliciosas (CSV injection)', () => {
    const csv = gerarCsv(
      [
        procedimento({
          nome_paciente: '=HYPERLINK("https://exemplo.com","clique")',
          anotacoes: '+1+1',
        }),
        procedimento({
          id: '2',
          nome_paciente: '  =SOMA(A1:A2)',
          anotacoes: 'Texto normal',
        }),
      ],
      meta,
    )

    expect(csv).toContain(`"'=HYPERLINK(""https://exemplo.com"",""clique"")"`)
    expect(csv).toContain(`"'+1+1"`)
    expect(csv).toContain(`"'  =SOMA(A1:A2)"`)
  })

  it('classifica corretamente registros cancelados', () => {
    const csv = gerarCsv(
      [procedimento({ status: 'cancelado', cancelado_em: '2026-12-10T10:00:00Z' })],
      meta,
    )

    expect(csv).toContain('"Cancelado"')
  })
})
