/**
 * Acesso ao Supabase.
 *
 * - As variáveis VITE_* são embutidas no bundle do frontend. Por isso usamos
 *   somente a chave pública "anon", nunca a service_role.
 * - A proteção real dos dados acontece no banco (RLS), não no cliente.
 * - Sem credenciais, o modo demonstração fica disponível APENAS em
 *   desenvolvimento. Em produção, o login é bloqueado para evitar que dados
 *   de pacientes sejam gravados apenas no localStorage do navegador.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const chaveAnon = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const configuracaoAusente = !url || !chaveAnon
export const modoDemo = import.meta.env.DEV && configuracaoAusente

if (configuracaoAusente && !modoDemo) {
  console.error(
    'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente de produção.',
  )
}

export const supabase: SupabaseClient | null = configuracaoAusente
  ? null
  : createClient(url as string, chaveAnon as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })

export function exigirSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase não configurado. Defina as variáveis de ambiente.')
  }
  return supabase
}
