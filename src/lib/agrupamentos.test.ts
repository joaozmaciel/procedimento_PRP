import { describe, expect, it } from 'vitest'
import type { Procedimento } from './tipos'
import { agruparPor, resumirRelatorio } from './agrupamentos'

function procedimento(overrides: Partial<Procedimento> = {}): Procedimento {
  return {
    id: crypto.randomUUID(),
    data: '2026-12-11',
    horario: '09:00:00',
    nome_paciente: 'Paciente',
    local_atendimento: 'Clínica A',
    medico: 'Dra. Helena',
    assistente: 'Camila',
    anotacoes: null,
    status: 'ativo',
    cancelado_em: null,
    criado_por: 'u1',
    atualizado_por: 'u1',
    criado_em: '2026-12-01T12:00:00Z',
    atualizado_em: '2026-12-01T12:00:00Z',
    ...overrides,
  }
}

describe('agrupamentos', () => {
  it('conta e ordena por quantidade decrescente', () => {
    const registros = [
      procedimento({ local_atendimento: 'Clínica A' }),
      procedimento({ local_atendimento: 'Clínica B' }),
      procedimento({ local_atendimento: 'Clínica A' }),
    ]

    expect(agruparPor(registros, 'local_atendimento')).toEqual([
      { rotulo: 'Clínica A', quantidade: 2 },
      { rotulo: 'Clínica B', quantidade: 1 },
    ])
  })

  it('consolida o resumo do relatório', () => {
    const registros = [
      procedimento(),
      procedimento({ medico: 'Dr. Rafael', assistente: 'Juliana' }),
    ]
    const resumo = resumirRelatorio(registros)

    expect(resumo.total).toBe(2)
    expect(resumo.locais).toBe(1)
    expect(resumo.medicos).toBe(2)
    expect(resumo.assistentes).toBe(2)
    expect(resumo.gruposMedico[0].quantidade).toBe(1)
  })
})
