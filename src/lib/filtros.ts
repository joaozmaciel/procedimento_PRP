/**
 * Filtros compartilhados entre a listagem e o relatório.
 *
 * A fonte da verdade é a URL (query string): assim o usuário pode atualizar a
 * página, compartilhar um link interno e abrir o relatório já com os mesmos
 * filtros aplicados.
 */
import type { FiltrosProcedimento, Procedimento } from './tipos'
import { formatarData } from './formatadores'

export const FILTROS_VAZIOS: FiltrosProcedimento = {
  busca: '',
  de: '',
  ate: '',
  local: '',
  medico: '',
  assistente: '',
  incluirCancelados: false,
}

const LIMITE_BUSCA = 160

function texto(valor: string | null): string {
  return (valor ?? '').trim().slice(0, LIMITE_BUSCA)
}

/** Aceita apenas datas ISO reais; URLs adulteradas viram filtro vazio. */
function dataDoFiltro(valor: string | null): string {
  const candidato = texto(valor)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidato)) return ''
  const [ano, mes, dia] = candidato.split('-').map(Number)
  const data = new Date(ano, mes - 1, dia)
  const existe =
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  return existe ? candidato : ''
}

export function filtrosDaUrl(params: URLSearchParams): FiltrosProcedimento {
  return {
    busca: texto(params.get('q')),
    de: dataDoFiltro(params.get('de')),
    ate: dataDoFiltro(params.get('ate')),
    local: texto(params.get('local')),
    medico: texto(params.get('medico')),
    assistente: texto(params.get('assistente')),
    incluirCancelados: params.get('cancelados') === '1',
  }
}

export function filtrosParaUrl(
  filtros: FiltrosProcedimento,
  pagina = 1,
): URLSearchParams {
  const params = new URLSearchParams()

  if (filtros.busca) params.set('q', filtros.busca)
  if (filtros.de) params.set('de', filtros.de)
  if (filtros.ate) params.set('ate', filtros.ate)
  if (filtros.local) params.set('local', filtros.local)
  if (filtros.medico) params.set('medico', filtros.medico)
  if (filtros.assistente) params.set('assistente', filtros.assistente)
  if (filtros.incluirCancelados) params.set('cancelados', '1')
  if (pagina > 1) params.set('pagina', String(pagina))

  return params
}

export function contarFiltrosAtivos(filtros: FiltrosProcedimento): number {
  let total = 0
  if (filtros.busca) total += 1
  if (filtros.de || filtros.ate) total += 1
  if (filtros.local) total += 1
  if (filtros.medico) total += 1
  if (filtros.assistente) total += 1
  if (filtros.incluirCancelados) total += 1
  return total
}

export function descreverPeriodo(filtros: FiltrosProcedimento): string {
  if (filtros.de && filtros.ate) {
    return `${formatarData(filtros.de)} a ${formatarData(filtros.ate)}`
  }
  if (filtros.de) return `A partir de ${formatarData(filtros.de)}`
  if (filtros.ate) return `Até ${formatarData(filtros.ate)}`
  return 'Todo o período'
}

/** Lista legível dos filtros; usada no relatório e no CSV. */
export function descreverFiltros(filtros: FiltrosProcedimento): string[] {
  const descricoes: string[] = []

  if (filtros.busca) descricoes.push(`Paciente contém "${filtros.busca}"`)
  if (filtros.de || filtros.ate) {
    descricoes.push(`Período: ${descreverPeriodo(filtros)}`)
  }
  if (filtros.local) descricoes.push(`Local: ${filtros.local}`)
  if (filtros.medico) descricoes.push(`Médico: ${filtros.medico}`)
  if (filtros.assistente) descricoes.push(`Assistente: ${filtros.assistente}`)
  if (filtros.incluirCancelados) descricoes.push('Inclui registros cancelados')

  if (descricoes.length === 0) {
    descricoes.push('Nenhum filtro aplicado (procedimentos ativos)')
  }

  return descricoes
}

export function intervaloInvalido(filtros: FiltrosProcedimento): boolean {
  return Boolean(filtros.de && filtros.ate && filtros.de > filtros.ate)
}

/** Remove acentos e normaliza a caixa para busca amigável. */
export function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Filtro em memória. É usado pelo adaptador de demonstração e pelos testes.
 * No Supabase, o equivalente é executado no Postgres (ILIKE + índices).
 */
export function filtrarProcedimentos(
  procedimentos: Procedimento[],
  filtros: FiltrosProcedimento,
): Procedimento[] {
  const busca = normalizarTexto(filtros.busca)

  return procedimentos.filter((procedimento) => {
    if (!filtros.incluirCancelados && procedimento.status !== 'ativo') {
      return false
    }
    if (busca && !normalizarTexto(procedimento.nome_paciente).includes(busca)) {
      return false
    }
    if (filtros.de && procedimento.data < filtros.de) return false
    if (filtros.ate && procedimento.data > filtros.ate) return false
    if (
      filtros.local &&
      procedimento.local_atendimento !== filtros.local
    ) {
      return false
    }
    if (filtros.medico && procedimento.medico !== filtros.medico) return false
    if (
      filtros.assistente &&
      procedimento.assistente !== filtros.assistente
    ) {
      return false
    }
    return true
  })
}
