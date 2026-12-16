import { describe, expect, it } from 'vitest'
import { esquemaProcedimento } from './validacao'

const dadosValidos = {
  data: '2026-12-11',
  horario: '09:30',
  nome_paciente: 'Ana Beatriz Souza',
  local_atendimento: 'Clínica Vida Plena',
  medico: 'Dra. Helena Martins',
  assistente: 'Camila Rocha',
  anotacoes: '',
}

describe('validação do procedimento', () => {
  it('aceita dados válidos', () => {
    expect(esquemaProcedimento.safeParse(dadosValidos).success).toBe(true)
  })

  it('rejeita campos obrigatórios vazios', () => {
    const resultado = esquemaProcedimento.safeParse({
      ...dadosValidos,
      nome_paciente: '',
      local_atendimento: '   ',
    })
    expect(resultado.success).toBe(false)
    if (!resultado.success) {
      const campos = resultado.error.issues.map((issue) => issue.path[0])
      expect(campos).toContain('nome_paciente')
      expect(campos).toContain('local_atendimento')
    }
  })

  it('rejeita data inexistente e horário inválido', () => {
    expect(
      esquemaProcedimento.safeParse({ ...dadosValidos, data: '2026-02-31' }).success,
    ).toBe(false)
    expect(
      esquemaProcedimento.safeParse({ ...dadosValidos, horario: '25:00' }).success,
    ).toBe(false)
  })

  it('respeita o limite de anotações', () => {
    expect(
      esquemaProcedimento.safeParse({
        ...dadosValidos,
        anotacoes: 'a'.repeat(2001),
      }).success,
    ).toBe(false)
  })
})
