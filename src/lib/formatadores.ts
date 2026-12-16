/**
 * Formatação de datas/horas em pt-BR e utilitários de exibição.
 *
 * Datas de procedimento são strings "YYYY-MM-DD" (coluna `date` do Postgres).
 * Para evitar o clássico deslocamento de fuso, montamos a data com os
 * componentes numéricos em vez de `new Date('YYYY-MM-DD')`.
 */

const formatadorData = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const formatadorDataHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatarData(iso: string): string {
  if (!iso) return '—'
  const [ano, mes, dia] = iso.split('-').map(Number)
  if (!ano || !mes || !dia) return iso
  return formatadorData.format(new Date(ano, mes - 1, dia))
}

export function formatarHorario(horario: string): string {
  if (!horario) return '—'
  return horario.slice(0, 5)
}

export function formatarDataHora(iso: string | null | undefined): string {
  if (!iso) return '—'
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return '—'
  return formatadorDataHora.format(data)
}

export function hojeIso(): string {
  const agora = new Date()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}`
}

export function carimboParaArquivo(): string {
  const agora = new Date()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  const hora = String(agora.getHours()).padStart(2, '0')
  const minuto = String(agora.getMinutes()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}_${hora}${minuto}`
}

export function nomeArquivoRelatorio(extensao: string): string {
  return `procedimentos-prp_${carimboParaArquivo()}.${extensao}`
}

export function percentual(parte: number, total: number): string {
  if (total <= 0) return '0%'
  return `${Math.round((parte / total) * 100)}%`
}

export function iniciais(nome: string): string {
  const partes = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (partes.length === 0) return 'PR'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase()
}
