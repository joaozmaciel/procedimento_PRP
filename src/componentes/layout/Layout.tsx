import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  FileBarChart2,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useAutenticacao } from '../../contexto/Autenticacao'
import { useAvisos } from '../../contexto/Avisos'
import { iniciais } from '../../lib/formatadores'
import { Marca } from '../ui/Marca'

const navegacao = [
  {
    para: '/procedimentos',
    rotulo: 'Procedimentos',
    descricao: 'Cadastro e listagem',
    icone: ClipboardList,
  },
  {
    para: '/relatorios',
    rotulo: 'Relatórios',
    descricao: 'Consolidado e exportação',
    icone: FileBarChart2,
  },
]

export function Layout() {
  const { usuario, sair, modoDemo } = useAutenticacao()
  const { notificar } = useAvisos()
  const navigate = useNavigate()
  const [menuAberto, setMenuAberto] = useState(false)

  if (!usuario) return null

  async function encerrarSessao() {
    try {
      await sair()
      navigate('/login', { replace: true })
    } catch {
      notificar('Não foi possível encerrar a sessão.', 'erro')
    }
  }

  return (
    <div className="min-h-screen lg:flex">
      {/* Overlay do menu mobile */}
      {menuAberto && (
        <button
          type="button"
          className="nao-imprimir fixed inset-0 z-30 bg-tinta-950/60 backdrop-blur-sm lg:hidden"
          aria-label="Fechar menu"
          onClick={() => setMenuAberto(false)}
        />
      )}

      <aside
        className={`nao-imprimir fixed inset-y-0 left-0 z-40 flex w-[19rem] flex-col overflow-y-auto bg-tinta-950 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          menuAberto ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Profundidade e brilho de marca */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-marca-500/15 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white/[0.05] to-transparent"
          aria-hidden
        />
        <div
          className="aneis-prp pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 opacity-40"
          aria-hidden
        />

        <div className="relative flex items-center justify-between px-5 pb-6 pt-7">
          <Marca invertida />
          <button
            type="button"
            className="rounded-lg p-2 text-tinta-300 transition hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setMenuAberto(false)}
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {modoDemo && (
          <div className="relative mx-4 mb-6 rounded-xl border border-marca-400/25 bg-marca-400/10 px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-marca-300">
              Modo demonstração
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-marca-100/60">
              Dados salvos apenas neste navegador.
            </p>
          </div>
        )}

        <nav className="relative flex-1 px-3" aria-label="Navegação principal">
          <p className="px-3 pb-3 text-[9px] font-bold uppercase tracking-[0.24em] text-tinta-500">
            Navegação
          </p>
          <div className="space-y-1.5">
            {navegacao.map((item) => {
              const Icone = item.icone
              return (
                <NavLink
                  key={item.para}
                  to={item.para}
                  onClick={() => setMenuAberto(false)}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                      isActive
                        ? 'bg-white/[0.06] text-white ring-1 ring-white/10'
                        : 'text-tinta-300 hover:bg-white/[0.04] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-full transition ${
                          isActive ? 'bg-marca-400' : 'bg-transparent'
                        }`}
                        aria-hidden
                      />
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                          isActive
                            ? 'bg-marca-400/15 text-marca-300 ring-1 ring-marca-400/20'
                            : 'bg-white/[0.03] text-tinta-400 group-hover:text-tinta-200'
                        }`}
                      >
                        <Icone className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">
                          {item.rotulo}
                        </span>
                        <span
                          className={`block truncate text-[11px] ${
                            isActive ? 'text-tinta-300' : 'text-tinta-500'
                          }`}
                        >
                          {item.descricao}
                        </span>
                      </span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>

          <div className="mt-8 rounded-xl border border-marca-400/15 bg-gradient-to-br from-marca-500/[0.12] to-transparent p-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-marca-300">
              Terapia
            </p>
            <p className="font-display mt-1.5 text-[15px] font-extrabold leading-snug text-white">
              Plasma Rico em Plaquetas
            </p>
            <p className="mt-1.5 text-[10px] leading-relaxed text-tinta-400">
              Registro clínico, consolidado e exportações auditáveis.
            </p>
          </div>
        </nav>

        <div className="relative space-y-3 p-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-marca-300 to-marca-600 text-[11px] font-extrabold text-tinta-950">
                {iniciais(usuario.nome)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {usuario.nome}
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-wide text-tinta-400">
                  {usuario.papel === 'admin' ? 'Administrador' : 'Profissional'}
                </p>
              </div>
              <button
                type="button"
                onClick={encerrarSessao}
                className="rounded-lg p-2 text-tinta-400 transition hover:bg-white/10 hover:text-vinho-300"
                aria-label="Sair do sistema"
                title="Sair"
              >
                <LogOut className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="mt-2 truncate text-[10px] text-tinta-500">
              {usuario.email}
            </p>
          </div>

          <div className="flex items-start gap-2 px-1 text-[10px] leading-relaxed text-tinta-500">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-marca-500"
              aria-hidden
            />
            <span>
              Uso restrito a profissionais autorizados. Acessos e exportações
              podem ser auditados.
            </span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="nao-imprimir sticky top-0 z-20 flex items-center justify-between border-b border-porcelana-200/80 bg-porcelana-50/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMenuAberto(true)}
            className="rounded-lg p-2 text-tinta-700 transition hover:bg-porcelana-100"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <Marca compacta />
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-marca-200 to-marca-400 text-[11px] font-extrabold text-tinta-950">
            {iniciais(usuario.nome)}
          </span>
        </header>

        <main className="mx-auto w-full max-w-[90rem] flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          <Outlet />
        </main>

        <footer className="nao-imprimir mx-auto w-full max-w-[90rem] px-4 pb-7 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center justify-between gap-2 border-t border-porcelana-200 pt-4 text-center text-[10px] leading-relaxed text-tinta-500 sm:flex-row sm:text-left">
            <p>
              <span className="font-semibold text-tinta-700">VMclínica</span> ·
              Ortopedia e Reabilitação
            </p>
            <p>
              PROCEDIMENTO PRP · Dados protegidos por autenticação e auditoria
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
