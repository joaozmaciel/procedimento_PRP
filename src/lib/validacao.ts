/**
 * Validação do formulário com Zod.
 * As mesmas regras essenciais também existem no banco (constraints), evitando
 * que dados inválidos entrem por chamadas diretas à API.
 */
import { z } from 'zod'

function dataExiste(valor: string): boolean {
  const [ano, mes, dia] = valor.split('-').map(Number)
  if (!ano || !mes || !dia) return false
  const data = new Date(ano, mes - 1, dia)
  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  )
}

const textoObrigatorio = (rotulo: string, max = 120) =>
  z
    .string()
    .trim()
    .min(1, `${rotulo} é obrigatório.`)
    .max(max, `${rotulo} deve ter no máximo ${max} caracteres.`)

export const esquemaProcedimento = z.object({
  data: z
    .string()
    .min(1, 'A data é obrigatória.')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe uma data válida.')
    .refine(dataExiste, 'Informe uma data válida.'),
  horario: z
    .string()
    .min(1, 'O horário é obrigatório.')
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Informe um horário válido (HH:MM).'),
  nome_paciente: textoObrigatorio('O nome do paciente', 160).min(
    2,
    'O nome do paciente deve ter ao menos 2 caracteres.',
  ),
  local_atendimento: textoObrigatorio('O local de atendimento'),
  medico: textoObrigatorio('O médico responsável'),
  assistente: textoObrigatorio('O assistente ou equipe de apoio'),
  anotacoes: z
    .string()
    .trim()
    .max(2000, 'As anotações devem ter no máximo 2.000 caracteres.')
    .optional(),
})

export type FormularioProcedimento = z.infer<typeof esquemaProcedimento>

export const formularioVazio: FormularioProcedimento = {
  data: '',
  horario: '',
  nome_paciente: '',
  local_atendimento: '',
  medico: '',
  assistente: '',
  anotacoes: '',
}
