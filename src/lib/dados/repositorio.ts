/**
 * Ponto único de acesso aos dados.
 * Basta configurar as variáveis do Supabase para sair do modo demonstração.
 */
import { modoDemo } from '../supabase'
import type { RepositorioProcedimentos } from '../tipos'
import { repositorioDemo } from './repositorio-demo'
import { repositorioSupabase } from './repositorio-supabase'

export const repositorio: RepositorioProcedimentos = modoDemo
  ? repositorioDemo
  : repositorioSupabase
