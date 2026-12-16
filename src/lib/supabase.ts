/**
 * Acesso ao Supabase.
 *
 * - As variáveis VITE_* são embutidas no bundle do frontend. Por isso usamos
 *   somente a chave pública "anon", nunca a service_role.
 * - A proteção real dos dados acontece no banco (RLS), não no cliente.
 * - Sem credenciais, o app sobe em modo demonstração e usa localStorage.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const chaveAnon = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const modoDemo = !url || !chaveAnon

export const supabase: SupabaseClient | null = modoDemo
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
