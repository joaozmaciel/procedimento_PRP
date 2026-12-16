/**
 * Adaptador de demonstração: persiste em localStorage, sem backend.
 * A interface é idêntica à do adaptador Supabase, então as páginas não sabem
 * (nem precisam saber) qual implementação está ativa.
 */
import type {
  DadosProcedimento,
  FiltrosProcedimento,
  OpcoesFiltros,
  Procedimento,
  RegistroExportacao,
  RepositorioProcedimentos,
  ResultadoPaginado,
} from '../tipos'
import { filtrarProcedimentos } from '../filtros'
import { criarSementeDemo } from './semente-demo'

const CHAVE_PROCEDIMENTOS = 'prp:procedimentos:v1'
const CHAVE_AUDITORIA = 'prp:auditoria-exportacoes:v1'
const USUARIO_DEMO = 'demo-admin'

function espera(ms = 180): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function gerarId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function ler(): Procedimento[] {
  try {
    const bruto = window.localStorage.getItem(CHAVE_PROCEDIMENTOS)
    if (bruto) {
      const dados = JSON.parse(bruto) as unknown
      if (Array.isArray(dados)) return dados as Procedimento[]
    }
  } catch {
    // Armazenamento corrompido: refaz a semente abaixo.
  }

  const semente = criarSementeDemo()
  gravar(semente)
  return semente
}

function gravar(procedimentos: Procedimento[]): void {
  window.localStorage.setItem(
    CHAVE_PROCEDIMENTOS,
    JSON.stringify(procedimentos),
  )
}

function ordenar(procedimentos: Procedimento[]): Procedimento[] {
  return [...procedimentos].sort((a, b) => {
    if (a.data !== b.data) return a.data < b.data ? 1 : -1
    if (a.horario !== b.horario) return a.horario < b.horario ? 1 : -1
    return a.nome_paciente.localeCompare(b.nome_paciente, 'pt-BR')
  })
}

function agora(): string {
  return new Date().toISOString()
}

function unicos(valores: string[]): string[] {
  return [...new Set(valores.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  )
}

export const repositorioDemo: RepositorioProcedimentos = {
  async listar(
    filtros: FiltrosProcedimento,
    pagina: number,
    porPagina: number,
  ): Promise<ResultadoPaginado<Procedimento>> {
    await espera()
    const resultado = filtrarProcedimentos(ler(), filtros)
    const inicio = (pagina - 1) * porPagina
    return {
      itens: resultado.slice(inicio, inicio + porPagina),
      total: resultado.length,
    }
  },

  async listarTodos(filtros: FiltrosProcedimento): Promise<Procedimento[]> {
    await espera()
    return ordenar(filtrarProcedimentos(ler(), filtros))
  },

  async obter(id: string): Promise<Procedimento | null> {
    await espera(100)
    return ler().find((procedimento) => procedimento.id === id) ?? null
  },

  async criar(dados: DadosProcedimento): Promise<Procedimento> {
    await espera(150)
    const carimbo = agora()
    const novo: Procedimento = {
      id: gerarId(),
      ...dados,
      anotacoes: dados.anotacoes || null,
      status: 'ativo',
      cancelado_em: null,
      criado_por: USUARIO_DEMO,
      atualizado_por: USUARIO_DEMO,
      criado_em: carimbo,
      atualizado_em: carimbo,
    }
    const procedimentos = [novo, ...ler()]
    gravar(procedimentos)
    return novo
  },

  async atualizar(
    id: string,
    dados: DadosProcedimento,
  ): Promise<Procedimento> {
    await espera(150)
    const procedimentos = ler()
    const indice = procedimentos.findIndex(
      (procedimento) => procedimento.id === id,
    )
    if (indice < 0) throw new Error('Procedimento não encontrado.')

    const atualizado: Procedimento = {
      ...procedimentos[indice],
      ...dados,
      anotacoes: dados.anotacoes || null,
      atualizado_por: USUARIO_DEMO,
      atualizado_em: agora(),
    }
    procedimentos[indice] = atualizado
    gravar(procedimentos)
    return atualizado
  },

  async cancelar(id: string): Promise<void> {
    await espera(150)
    const procedimentos = ler()
    const indice = procedimentos.findIndex(
      (procedimento) => procedimento.id === id,
    )
    if (indice < 0) throw new Error('Procedimento não encontrado.')
    procedimentos[indice] = {
      ...procedimentos[indice],
      status: 'cancelado',
      cancelado_em: agora(),
      atualizado_por: USUARIO_DEMO,
      atualizado_em: agora(),
    }
    gravar(procedimentos)
  },

  async restaurar(id: string): Promise<void> {
    await espera(150)
    const procedimentos = ler()
    const indice = procedimentos.findIndex(
      (procedimento) => procedimento.id === id,
    )
    if (indice < 0) throw new Error('Procedimento não encontrado.')
    procedimentos[indice] = {
      ...procedimentos[indice],
      status: 'ativo',
      cancelado_em: null,
      atualizado_por: USUARIO_DEMO,
      atualizado_em: agora(),
    }
    gravar(procedimentos)
  },

  async opcoes(): Promise<OpcoesFiltros> {
    const ativos = ler().filter(
      (procedimento) => procedimento.status === 'ativo',
    )
    return {
      locais: unicos(ativos.map((item) => item.local_atendimento)),
      medicos: unicos(ativos.map((item) => item.medico)),
      assistentes: unicos(ativos.map((item) => item.assistente)),
    }
  },

  async registrarExportacao(registro: RegistroExportacao): Promise<void> {
    try {
      const bruto = window.localStorage.getItem(CHAVE_AUDITORIA)
      const auditoria = bruto ? (JSON.parse(bruto) as unknown[]) : []
      auditoria.unshift({
        ...registro,
        usuario_id: USUARIO_DEMO,
        criado_em: agora(),
      })
      window.localStorage.setItem(
        CHAVE_AUDITORIA,
        JSON.stringify(auditoria.slice(0, 200)),
      )
    } catch {
      // Auditoria local indisponível não deve bloquear a demonstração.
    }
  },
}

/** Exposto apenas para facilitar testes/limpeza manual no console. */
export const chavesDemo = {
  procedimentos: CHAVE_PROCEDIMENTOS,
  auditoria: CHAVE_AUDITORIA,
}
