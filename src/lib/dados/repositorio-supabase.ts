/**
 * Adaptador Supabase/PostgreSQL.
 *
 * Toda a autorização é reforçada no banco via Row Level Security (RLS).
 * O filtro por nome usa ILIKE; o índice GIN/trigram criado na migration
 * mantém a busca eficiente mesmo com acentuação.
 */
import { exigirSupabase } from '../supabase'
import type {
  DadosProcedimento,
  FiltrosProcedimento,
  OpcoesFiltros,
  Procedimento,
  RegistroExportacao,
  RepositorioProcedimentos,
  ResultadoPaginado,
} from '../tipos'

const TAMANHO_LOTE = 1000
const LIMITE_MAXIMO = 100_000

interface ErroSupabase {
  message?: string
  code?: string
  details?: string
  hint?: string
}

function traduzirErro(erro: ErroSupabase): string {
  const mensagem = (erro.message ?? '').toLowerCase()

  if (
    erro.code === '42501' ||
    mensagem.includes('row-level security') ||
    mensagem.includes('permission denied')
  ) {
    return 'Você não tem permissão para esta operação.'
  }
  if (erro.code === '23505') {
    return 'Já existe um registro com estas informações.'
  }
  if (erro.code === '23514') {
    return 'Os dados informados são inválidos. Revise os campos.'
  }
  if (mensagem.includes('jwt') || mensagem.includes('not authenticated')) {
    return 'Sua sessão expirou. Entre novamente para continuar.'
  }
  if (mensagem.includes('failed to fetch') || mensagem.includes('network')) {
    return 'Não foi possível conectar ao serviço. Verifique sua internet.'
  }
  return 'Não foi possível concluir a operação. Tente novamente.'
}

function tratarErro(erro: ErroSupabase): never {
  // O detalhe fica no console para diagnóstico; a interface recebe mensagem
  // amigável e sem informações internas do banco.
  console.error('[procedimentos] erro Supabase:', erro)
  throw new Error(traduzirErro(erro))
}

function consulta(filtros: FiltrosProcedimento, contar: boolean) {
  const supabase = exigirSupabase()
  let query = supabase
    .from('procedimentos_prp')
    .select('*', contar ? { count: 'exact' } : undefined)

  const busca = filtros.busca.trim()
  if (busca) query = query.ilike('nome_paciente', `%${busca}%`)
  if (filtros.de) query = query.gte('data', filtros.de)
  if (filtros.ate) query = query.lte('data', filtros.ate)
  if (filtros.local) query = query.eq('local_atendimento', filtros.local)
  if (filtros.medico) query = query.eq('medico', filtros.medico)
  if (filtros.assistente) query = query.eq('assistente', filtros.assistente)
  if (!filtros.incluirCancelados) query = query.eq('status', 'ativo')

  return query
    .order('data', { ascending: false })
    .order('horario', { ascending: false })
}

function unicos(valores: (string | null)[]): string[] {
  return [
    ...new Set(
      valores
        .map((valor) => valor?.trim())
        .filter((valor): valor is string => Boolean(valor)),
    ),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

function listaDeTextos(valor: unknown): string[] {
  if (!Array.isArray(valor)) return []
  return valor.filter((item): item is string => typeof item === 'string')
}

export const repositorioSupabase: RepositorioProcedimentos = {
  async listar(
    filtros: FiltrosProcedimento,
    pagina: number,
    porPagina: number,
  ): Promise<ResultadoPaginado<Procedimento>> {
    const inicio = (pagina - 1) * porPagina
    const { data, error, count } = await consulta(filtros, true).range(
      inicio,
      inicio + porPagina - 1,
    )

    if (error) tratarErro(error)

    return {
      itens: (data ?? []) as Procedimento[],
      total: count ?? 0,
    }
  },

  async listarTodos(filtros: FiltrosProcedimento): Promise<Procedimento[]> {
    const todos: Procedimento[] = []
    let inicio = 0

    // PostgREST limita o número de linhas por requisição; paginamos em lotes.
    while (inicio < LIMITE_MAXIMO) {
      const { data, error } = await consulta(filtros, false).range(
        inicio,
        inicio + TAMANHO_LOTE - 1,
      )
      if (error) tratarErro(error)

      const lote = (data ?? []) as Procedimento[]
      todos.push(...lote)
      if (lote.length < TAMANHO_LOTE) break
      inicio += TAMANHO_LOTE
    }

    return todos
  },

  async obter(id: string): Promise<Procedimento | null> {
    const { data, error } = await exigirSupabase()
      .from('procedimentos_prp')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) tratarErro(error)
    return (data as Procedimento | null) ?? null
  },

  async criar(
    dados: DadosProcedimento,
    usuarioId: string,
  ): Promise<Procedimento> {
    const { data, error } = await exigirSupabase()
      .from('procedimentos_prp')
      .insert({
        ...dados,
        anotacoes: dados.anotacoes || null,
        criado_por: usuarioId,
        atualizado_por: usuarioId,
      })
      .select('*')
      .single()

    if (error) tratarErro(error)
    return data as Procedimento
  },

  async atualizar(
    id: string,
    dados: DadosProcedimento,
    usuarioId: string,
  ): Promise<Procedimento> {
    const { data, error } = await exigirSupabase()
      .from('procedimentos_prp')
      .update({
        ...dados,
        anotacoes: dados.anotacoes || null,
        atualizado_por: usuarioId,
      })
      .eq('id', id)
      .select('*')
      .single()

    if (error) tratarErro(error)
    return data as Procedimento
  },

  async cancelar(id: string, usuarioId: string): Promise<void> {
    const { error } = await exigirSupabase()
      .from('procedimentos_prp')
      .update({
        status: 'cancelado',
        cancelado_em: new Date().toISOString(),
        atualizado_por: usuarioId,
      })
      .eq('id', id)

    if (error) tratarErro(error)
  },

  async restaurar(id: string, usuarioId: string): Promise<void> {
    const { error } = await exigirSupabase()
      .from('procedimentos_prp')
      .update({
        status: 'ativo',
        cancelado_em: null,
        atualizado_por: usuarioId,
      })
      .eq('id', id)

    if (error) tratarErro(error)
  },

  async opcoes(): Promise<OpcoesFiltros> {
    const supabase = exigirSupabase()

    // RPC criada na migration: devolve listas distintas já respeitando RLS.
    const { data, error } = await supabase.rpc('opcoes_filtros')
    if (!error && data && typeof data === 'object') {
      const objeto = data as Record<string, unknown>
      return {
        locais: listaDeTextos(objeto.locais),
        medicos: listaDeTextos(objeto.medicos),
        assistentes: listaDeTextos(objeto.assistentes),
      }
    }

    // Fallback defensivo caso a RPC ainda não tenha sido aplicada.
    const { data: linhas, error: erroFallback } = await supabase
      .from('procedimentos_prp')
      .select('local_atendimento, medico, assistente')
      .eq('status', 'ativo')
      .limit(5000)

    if (erroFallback) tratarErro(erroFallback)

    const registros = (linhas ?? []) as Pick<
      Procedimento,
      'local_atendimento' | 'medico' | 'assistente'
    >[]

    return {
      locais: unicos(registros.map((item) => item.local_atendimento)),
      medicos: unicos(registros.map((item) => item.medico)),
      assistentes: unicos(registros.map((item) => item.assistente)),
    }
  },

  async registrarExportacao(
    registro: RegistroExportacao,
    usuarioId: string,
  ): Promise<void> {
    const { error } = await exigirSupabase()
      .from('exportacoes_auditoria')
      .insert({
        usuario_id: usuarioId,
        formato: registro.formato,
        total_registros: registro.total_registros,
        filtros: registro.filtros,
        finalidade: registro.finalidade,
      })

    if (error) tratarErro(error)
  },
}
