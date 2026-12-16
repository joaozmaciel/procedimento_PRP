import type { Procedimento, Usuario } from './tipos'

/**
 * Regra de interface espelhando a política de RLS:
 * administradores gerenciam qualquer registro; profissionais, apenas os seus.
 */
export function podeGerenciar(
  procedimento: Procedimento,
  usuario: Usuario | null,
): boolean {
  if (!usuario) return false
  if (usuario.papel === 'admin') return true
  return procedimento.criado_por === usuario.id
}
