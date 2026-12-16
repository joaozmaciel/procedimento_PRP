import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAutenticacao } from '../../contexto/Autenticacao'
import { TelaCarregando } from '../ui/Carregando'

/** Guarda de rota: sem sessão válida, volta ao login preservando o destino. */
export function RotaProtegida() {
  const { usuario, carregando } = useAutenticacao()
  const location = useLocation()

  if (carregando) return <TelaCarregando mensagem="Verificando sessão…" />

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ de: `${location.pathname}${location.search}` }}
      />
    )
  }

  return <Outlet />
}
