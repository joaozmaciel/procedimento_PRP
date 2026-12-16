import { describe, expect, it } from 'vitest'
import type { Procedimento } from './tipos'
import {
  FILTROS_VAZIOS,
  descreverPeriodo,
  filtrarProcedimentos,
  filtrosDaUrl,
  filtrosParaUrl,
  intervaloInvalido,
  normalizarTexto,
} from './filtros'

function procedimento(overrides: Partial<Procedimento> = {}): Procedimento {
  return {
    id: '1',
    data: '2026-12-11',
    horario: '09:00:00',
    nome_paciente: 'Ana Beatriz Souza',
    local_atendimento: 'Clínica Vida Plena',
    medico: 'Dra. Helena Martins',
    assistente: 'Camila Rocha',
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

describe('filtros', () => {
  it('normaliza acentos e caixa', () => {
    expect(normalizarTexto('  João  ')).toBe('joao')
    expect(normalizarTexto('PATRÍCIA')).toBe('patricia')
  })

  it('busca por paciente ignorando acentos', () => {
    const registros = [
      procedimento({ id: '1', nome_paciente: 'João Pedro Santos' }),
      procedimento({ id: '2', nome_paciente: 'Mariana Costa' }),
    ]
    const resultado = filtrarProcedimentos(registros, {
      ...FILTROS_VAZIOS,
      busca: 'joao',
    })
    expect(resultado.map((item) => item.id)).toEqual(['1'])
  })

  it('aplica intervalo de datas e filtros de equipe/local', () => {
    const registros = [
      procedimento({ id: '1', data: '2026-12-01' }),
      procedimento({
        id: '2',
        data: '2026-12-10',
        local_atendimento: 'Centro Médico Aurora',
      }),
      procedimento({
        id: '3',
        data: '2026-12-20',
        medico: 'Dr. Rafael Nogueira',
      }),
    ]

    expect(
      filtrarProcedimentos(registros, {
        ...FILTROS_VAZIOS,
        de: '2026-12-05',
        ate: '2026-12-15',
      }).map((item) => item.id),
    ).toEqual(['2'])

    expect(
      filtrarProcedimentos(registros, {
        ...FILTROS_VAZIOS,
        local: 'Centro Médico Aurora',
      }).map((item) => item.id),
    ).toEqual(['2'])

    expect(
      filtrarProcedimentos(registros, {
        ...FILTROS_VAZIOS,
        medico: 'Dr. Rafael Nogueira',
      }).map((item) => item.id),
    ).toEqual(['3'])
  })

  it('exclui cancelados por padrão e permite incluí-los', () => {
    const registros = [
      procedimento({ id: '1' }),
      procedimento({ id: '2', status: 'cancelado', cancelado_em: '2026-12-01T10:00:00Z' }),
    ]

    expect(filtrarProcedimentos(registros, FILTROS_VAZIOS)).toHaveLength(1)
    expect(
      filtrarProcedimentos(registros, {
        ...FILTROS_VAZIOS,
        incluirCancelados: true,
      }),
    ).toHaveLength(2)
  })

  it('faz roundtrip dos filtros pela URL', () => {
    const filtros = {
      busca: 'Ana',
      de: '2026-12-01',
      ate: '2026-12-31',
      local: 'Clínica Vida Plena',
      medico: 'Dra. Helena Martins',
      assistente: 'Camila Rocha',
      incluirCancelados: true,
    }
    const url = filtrosParaUrl(filtros, 3)
    expect(url.get('pagina')).toBe('3')
    expect(filtrosDaUrl(url)).toEqual(filtros)
  })

  it('ignora datas inválidas vindas de URL adulterada', () => {
    const filtros = filtrosDaUrl(
      new URLSearchParams({ de: '2026-02-31', ate: 'ontem' }),
    )
    expect(filtros.de).toBe('')
    expect(filtros.ate).toBe('')
  })

  it('descreve período e detecta intervalo inválido', () => {
    expect(
      descreverPeriodo({
        ...FILTROS_VAZIOS,
        de: '2026-12-01',
        ate: '2026-12-31',
      }),
    ).toBe('01/12/2026 a 31/12/2026')
    expect(
      intervaloInvalido({
        ...FILTROS_VAZIOS,
        de: '2026-12-31',
        ate: '2026-12-01',
      }),
    ).toBe(true)
  })
})
