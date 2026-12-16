import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProvedorAutenticacao } from './contexto/Autenticacao'
import { ProvedorAvisos } from './contexto/Avisos'
import { Layout } from './componentes/layout/Layout'
import { RotaProtegida } from './componentes/layout/RotaProtegida'
import { PaginaLogin } from './paginas/Login'
import { PaginaCapa } from './paginas/Capa'
import { PaginaProcedimentos } from './paginas/Procedimentos'
import { PaginaProcedimentoFormulario } from './paginas/ProcedimentoFormulario'
import { PaginaRelatorios } from './paginas/Relatorios'
import { PaginaNaoEncontrada } from './paginas/NaoEncontrada'

export function App() {
  return (
    <BrowserRouter>
      <ProvedorAvisos>
        <ProvedorAutenticacao>
          <Routes>
            <Route path="/login" element={<PaginaLogin />} />
            <Route path="/capa" element={<PaginaCapa />} />

            <Route element={<RotaProtegida />}>
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/procedimentos" replace />} />
                <Route path="procedimentos" element={<PaginaProcedimentos />} />
                <Route
                  path="procedimentos/novo"
                  element={<PaginaProcedimentoFormulario />}
                />
                <Route
                  path="procedimentos/:id/editar"
                  element={<PaginaProcedimentoFormulario />}
                />
                <Route path="relatorios" element={<PaginaRelatorios />} />
                <Route path="*" element={<PaginaNaoEncontrada />} />
              </Route>
            </Route>
          </Routes>
        </ProvedorAutenticacao>
      </ProvedorAvisos>
    </BrowserRouter>
  )
}
