/**
 * Tipos compartilhados entre as camadas de dados, validação e interface.
 * Mantê-los em um único arquivo ajuda a manter o contrato do domínio explícito.
 */

export type PapelUsuario = 'admin' | 'profissional'
export type StatusProcedimento = 'ativo' | 'cancelado'
export type FormatoExportacao = 'csv' | 'xlsx' | 'pdf'

export interface Usuario {
  id: string
  email: string
  nome: string
  papel: PapelUsuario
}

/** Registro completo, como é persistido no banco. */
export interface Procedimento {
  id: string
  data: string // YYYY-MM-DD
  horario: string // HH:MM:SS (o Postgres devolve com segundos)
  nome_paciente: string
  local_atendimento: string
  medico: string
  assistente: string
  anotacoes: string | null
  status: StatusProcedimento
  cancelado_em: string | null
  criado_por: string | null
  atualizado_por: string | null
  criado_em: string
  atualizado_em: string
}

/** Dados aceitos pelo formulário (sem campos controlados pelo sistema). */
export interface DadosProcedimento {
  data: string
  horario: string
  nome_paciente: string
  local_atendimento: string
  medico: string
  assistente: string
  anotacoes: string
}

export interface FiltrosProcedimento {
  busca: string
  de: string
  ate: string
  local: string
  medico: string
  assistente: string
  incluirCancelados: boolean
}

export interface OpcoesFiltros {
  locais: string[]
  medicos: string[]
  assistentes: string[]
}

export interface ResultadoPaginado<T> {
  itens: T[]
  total: number
}

export interface GrupoContagem {
  rotulo: string
  quantidade: number
}

export interface RegistroExportacao {
  formato: FormatoExportacao
  total_registros: number
  filtros: FiltrosProcedimento
  finalidade: string
}

/** Adaptador de persistência: Supabase em produção, localStorage na demo. */
export interface RepositorioProcedimentos {
  listar(
    filtros: FiltrosProcedimento,
    pagina: number,
    porPagina: number,
  ): Promise<ResultadoPaginado<Procedimento>>

  listarTodos(filtros: FiltrosProcedimento): Promise<Procedimento[]>

  obter(id: string): Promise<Procedimento | null>

  criar(dados: DadosProcedimento, usuarioId: string): Promise<Procedimento>

  atualizar(
    id: string,
    dados: DadosProcedimento,
    usuarioId: string,
  ): Promise<Procedimento>

  cancelar(id: string, usuarioId: string): Promise<void>

  restaurar(id: string, usuarioId: string): Promise<void>

  opcoes(): Promise<OpcoesFiltros>

  registrarExportacao(
    registro: RegistroExportacao,
    usuarioId: string,
  ): Promise<void>
}
