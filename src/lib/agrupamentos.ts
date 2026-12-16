/**
 * Agrupamentos do relatório. A agregação roda no cliente porque o relatório
 * já carrega o conjunto filtrado para exportação; para volumes muito grandes,
 * a evolução natural é mover essas contagens para uma view ou RPC no Postgres.
 */
import type { GrupoContagem, Procedimento } from './tipos'

export type CampoAgrupavel = 'local_atendimento' | 'medico' | 'assistente'

export function agruparPor(
  procedimentos: Procedimento[],
  campo: CampoAgrupavel,
): GrupoContagem[] {
  const contagem = new Map<string, number>()

  for (const procedimento of procedimentos) {
    const valor = procedimento[campo]?.trim() || 'Não informado'
    contagem.set(valor, (contagem.get(valor) ?? 0) + 1)
  }

  return [...contagem.entries()]
    .map(([rotulo, quantidade]) => ({ rotulo, quantidade }))
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.rotulo.localeCompare(b.rotulo, 'pt-BR'),
    )
}

export interface ResumoRelatorio {
  total: number
  locais: number
  medicos: number
  assistentes: number
  gruposLocal: GrupoContagem[]
  gruposMedico: GrupoContagem[]
  gruposAssistente: GrupoContagem[]
}

export function resumirRelatorio(
  procedimentos: Procedimento[],
): ResumoRelatorio {
  const gruposLocal = agruparPor(procedimentos, 'local_atendimento')
  const gruposMedico = agruparPor(procedimentos, 'medico')
  const gruposAssistente = agruparPor(procedimentos, 'assistente')

  return {
    total: procedimentos.length,
    locais: gruposLocal.length,
    medicos: gruposMedico.length,
    assistentes: gruposAssistente.length,
    gruposLocal,
    gruposMedico,
    gruposAssistente,
  }
}
