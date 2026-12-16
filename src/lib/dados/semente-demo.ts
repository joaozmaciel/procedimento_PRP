/**
 * Dados de exemplo usados SOMENTE no modo demonstração (localStorage).
 * Não há qualquer conexão com banco de produção nesta semente.
 */
import type { Procedimento } from '../tipos'

function dataRelativa(dias: number): string {
  const data = new Date()
  data.setDate(data.getDate() + dias)
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

function instanteRelativo(dias: number, hora: number): string {
  const data = new Date()
  data.setDate(data.getDate() + dias)
  data.setHours(hora, 0, 0, 0)
  return data.toISOString()
}

interface Semente {
  dias: number
  horario: string
  paciente: string
  local: string
  medico: string
  assistente: string
  anotacoes: string
  cancelado?: boolean
}

const SEMENTE: Semente[] = [
  {
    dias: 0,
    horario: '08:30',
    paciente: 'Ana Beatriz Souza',
    local: 'Clínica Vida Plena — Sala 2',
    medico: 'Dra. Helena Martins',
    assistente: 'Camila Rocha',
    anotacoes:
      'PRP bilateral em joelhos para osteoartrite inicial. Sem intercorrências.',
  },
  {
    dias: -1,
    horario: '10:00',
    paciente: 'Carlos Eduardo Lima',
    local: 'Centro Médico Aurora',
    medico: 'Dr. Rafael Nogueira',
    assistente: 'Juliana Prado',
    anotacoes: 'Tendinopatia do manguito rotador. Aplicação guiada por US.',
  },
  {
    dias: -2,
    horario: '14:30',
    paciente: 'Fernanda Alves Ribeiro',
    local: 'Clínica Vida Plena — Sala 2',
    medico: 'Dra. Helena Martins',
    assistente: 'Camila Rocha',
    anotacoes: 'Protocolo capilar — couro cabeludo. Orientada quanto ao repouso.',
  },
  {
    dias: -3,
    horario: '09:15',
    paciente: 'João Pedro Santos',
    local: 'Instituto Bem Estar',
    medico: 'Dra. Patrícia Azevedo',
    assistente: 'Marcos Vinícius',
    anotacoes: 'PRP facial. Paciente em uso de antiagregante — conduta revisada.',
  },
  {
    dias: -5,
    horario: '11:00',
    paciente: 'Luciana Ferreira',
    local: 'Clínica Ortopédica Movimento',
    medico: 'Dr. Rafael Nogueira',
    assistente: 'Juliana Prado',
    anotacoes: 'Epicondilite lateral. Retorno em 30 dias para avaliação.',
  },
  {
    dias: -7,
    horario: '16:00',
    paciente: 'Roberto Nunes',
    local: 'Instituto Bem Estar',
    medico: 'Dra. Patrícia Azevedo',
    assistente: 'Marcos Vinícius',
    anotacoes: 'Aplicação em face e pescoço. Sem queixas durante o procedimento.',
  },
  {
    dias: -9,
    horario: '08:00',
    paciente: 'Mariana Costa',
    local: 'Clínica Vida Plena — Sala 1',
    medico: 'Dra. Helena Martins',
    assistente: 'Sofia Almeida',
    anotacoes: 'PRP em joelho direito. Compressa fria orientada por 15 minutos.',
  },
  {
    dias: -11,
    horario: '13:30',
    paciente: 'Paulo Henrique Melo',
    local: 'Centro Médico Aurora',
    medico: 'Dr. Bruno Carvalho',
    assistente: 'Juliana Prado',
    anotacoes: 'Fasciíte plantar. Coleta e aplicação no mesmo atendimento.',
  },
  {
    dias: -13,
    horario: '15:00',
    paciente: 'Renata Oliveira',
    local: 'Clínica Ortopédica Movimento',
    medico: 'Dr. Bruno Carvalho',
    assistente: 'Sofia Almeida',
    anotacoes: 'Tendinopatia patelar. Recomendado acompanhamento fisioterápico.',
  },
  {
    dias: -15,
    horario: '10:30',
    paciente: 'Thiago Martins',
    local: 'Instituto Bem Estar',
    medico: 'Dra. Patrícia Azevedo',
    assistente: 'Camila Rocha',
    anotacoes: 'PRP capilar — segunda sessão. Boa evolução relatada.',
  },
  {
    dias: -18,
    horario: '09:00',
    paciente: 'Beatriz Fernandes',
    local: 'Clínica Vida Plena — Sala 2',
    medico: 'Dra. Helena Martins',
    assistente: 'Sofia Almeida',
    anotacoes: 'Procedimento cancelado a pedido da paciente.',
    cancelado: true,
  },
  {
    dias: -20,
    horario: '17:00',
    paciente: 'Gustavo Rocha',
    local: 'Centro Médico Aurora',
    medico: 'Dr. Rafael Nogueira',
    assistente: 'Marcos Vinícius',
    anotacoes: 'PRP em ombro esquerdo. Sem intercorrências.',
  },
  {
    dias: -24,
    horario: '11:30',
    paciente: 'Larissa Souza',
    local: 'Clínica Ortopédica Movimento',
    medico: 'Dr. Bruno Carvalho',
    assistente: 'Juliana Prado',
    anotacoes: 'Condromalácia patelar. Aplicação intra-articular.',
  },
  {
    dias: -28,
    horario: '08:45',
    paciente: 'Eduardo Pereira',
    local: 'Instituto Bem Estar',
    medico: 'Dra. Patrícia Azevedo',
    assistente: 'Sofia Almeida',
    anotacoes: 'PRP facial — primeira sessão. Orientado sobre cuidados pós.',
  },
  {
    dias: -32,
    horario: '14:00',
    paciente: 'Camila Teixeira',
    local: 'Clínica Vida Plena — Sala 1',
    medico: 'Dra. Helena Martins',
    assistente: 'Camila Rocha',
    anotacoes: 'Dor patelofemoral. Protocolo de três sessões iniciado.',
  },
  {
    dias: -35,
    horario: '10:15',
    paciente: 'Rafael Gonçalves',
    local: 'Centro Médico Aurora',
    medico: 'Dr. Rafael Nogueira',
    assistente: 'Marcos Vinícius',
    anotacoes: 'Lesão parcial do tendão de Aquiles. Sem intercorrências.',
  },
  {
    dias: -40,
    horario: '09:30',
    paciente: 'Isabela Moreira',
    local: 'Clínica Ortopédica Movimento',
    medico: 'Dr. Bruno Carvalho',
    assistente: 'Juliana Prado',
    anotacoes: 'PRP em joelho esquerdo. Retorno agendado.',
  },
  {
    dias: -45,
    horario: '16:30',
    paciente: 'Vinícius Barbosa',
    local: 'Instituto Bem Estar',
    medico: 'Dra. Patrícia Azevedo',
    assistente: 'Camila Rocha',
    anotacoes: 'Alopecia androgenética. Manutenção trimestral recomendada.',
  },
]

export function criarSementeDemo(): Procedimento[] {
  return SEMENTE.map((item, indice) => {
    const criadoEm = instanteRelativo(item.dias, 7)
    return {
      id: `demo-${String(indice + 1).padStart(4, '0')}`,
      data: dataRelativa(item.dias),
      horario: item.horario,
      nome_paciente: item.paciente,
      local_atendimento: item.local,
      medico: item.medico,
      assistente: item.assistente,
      anotacoes: item.anotacoes,
      status: item.cancelado ? 'cancelado' : 'ativo',
      cancelado_em: item.cancelado ? instanteRelativo(item.dias, 8) : null,
      criado_por: 'demo-admin',
      atualizado_por: 'demo-admin',
      criado_em: criadoEm,
      atualizado_em: criadoEm,
    }
  })
}
