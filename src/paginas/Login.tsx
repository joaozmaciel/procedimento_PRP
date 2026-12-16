import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import {
  AlertCircle,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileBarChart2,
  FlaskConical,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { useAutenticacao } from '../contexto/Autenticacao'
import { Botao } from '../componentes/ui/Botao'
import { Campo } from '../componentes/ui/Campo'
import { Marca } from '../componentes/ui/Marca'
import { IlustracaoVial } from '../componentes/ui/IlustracaoVial'
import { TelaCarregando } from '../componentes/ui/Carregando'

const destaques = [
  {
    icone: ClipboardCheck,
    titulo: 'Registro rápido e organizado',
    texto: 'Cadastre, edite e consulte procedimentos por paciente.',
  },
  {
    icone: FileBarChart2,
    titulo: 'Relatórios que fazem sentido',
    texto: 'Totais e agrupamentos por local, médico e assistente.',
  },
  {
    icone: ShieldCheck,
    titulo: 'Privacidade em primeiro lugar',
    texto: 'Acesso controlado e exportações auditadas.',
  },
]

export function PaginaLogin() {
  const { usuario, carregando, entrar, modoDemo } = useAutenticacao()
  const location = useLocation()
  const destino =
    (location.state as { de?: string } | null)?.de ?? '/procedimentos'

  const [email, setEmail] = useState(modoDemo ? 'demo@prp.local' : '')
  const [senha, setSenha] = useState(modoDemo ? 'prp-demo-2026' : '')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  if (carregando) return <TelaCarregando mensagem="Preparando o acesso…" />
  if (usuario) return <Navigate to={destino} replace />

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return
    setErro('')
    setEnviando(true)
    try {
      await entrar(email, senha)
    } catch (falha) {
      setErro(
        falha instanceof Error
          ? falha.message
          : 'Não foi possível entrar. Tente novamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="min-h-screen bg-porcelana-50 lg:grid lg:grid-cols-[1.06fr_0.94fr]">
      {/* Painel institucional (desktop) */}
      <aside className="relative hidden overflow-hidden bg-tinta-950 px-12 py-10 lg:flex lg:flex-col">
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-marca-500/15 blur-3xl"
          aria-hidden
        />
        <div
          className="aneis-prp pointer-events-none absolute -right-40 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 opacity-60"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-48 -left-24 h-96 w-96 rounded-full bg-tinta-700/30 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-marca-400/30 to-transparent"
          aria-hidden
        />

        <div className="relative">
          <Marca invertida />
        </div>

        <div className="relative my-auto grid items-center gap-8 py-10 xl:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.42em] text-marca-300">
              Terapia
            </p>
            <p className="font-display mt-2 text-[7.5rem] font-extrabold leading-[0.78] tracking-tight text-marca-400 xl:text-[8.5rem]">
              PRP
            </p>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.28em] text-porcelana-100/80">
              Plasma Rico em Plaquetas
            </p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-tinta-300">
              Centralize os registros de Plasma Rico em Plaquetas, acompanhe a
              equipe e gere relatórios consolidados sem perder a rastreabilidade
              do cuidado.
            </p>

            <ul className="mt-8 space-y-4">
              {destaques.map((item) => {
                const Icone = item.icone
                return (
                  <li key={item.titulo} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-marca-400/20 bg-marca-400/10 text-marca-300">
                      <Icone className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-porcelana-50">
                        {item.titulo}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-tinta-400">
                        {item.texto}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <IlustracaoVial className="hidden h-[21rem] w-auto justify-self-center drop-shadow-2xl xl:block" />
        </div>

        <div className="relative flex items-start gap-2.5 border-t border-white/10 pt-5 text-[10px] leading-relaxed text-tinta-400">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-marca-400"
            aria-hidden
          />
          <p>
            Ambiente de uso restrito. Dados pessoais de pacientes tratados
            conforme a LGPD. Todo acesso deve ter finalidade assistencial
            autorizada.
          </p>
        </div>
      </aside>

      {/* Formulário */}
      <main className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-marca-100/40 to-transparent"
          aria-hidden
        />

        <div className="relative w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Marca />
            <div className="mt-6 flex items-end gap-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-marca-700">
                Terapia
              </p>
              <p className="font-display text-4xl font-extrabold leading-none text-marca-600">
                PRP
              </p>
              <p className="pb-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-tinta-500">
                Plasma Rico em Plaquetas
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-porcelana-200 bg-white p-6 shadow-[0_28px_70px_-32px_rgba(11,29,42,0.35)] sm:p-8">
            <div
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-marca-300 via-marca-500 to-tinta-900"
              aria-hidden
            />

            <div className="flex items-center gap-2">
              <span className="h-px w-7 bg-marca-500" aria-hidden />
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-marca-700">
                Acesso seguro
              </p>
            </div>
            <h2 className="font-display mt-3 text-[26px] font-extrabold tracking-tight text-tinta-950">
              Entrar no sistema
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-tinta-500">
              Use suas credenciais institucionais para continuar.
            </p>

            {modoDemo && (
              <div className="mt-5 rounded-xl border border-marca-200 bg-marca-50/80 p-3.5">
                <div className="flex items-start gap-2.5">
                  <FlaskConical
                    className="mt-0.5 h-4 w-4 shrink-0 text-marca-700"
                    aria-hidden
                  />
                  <div className="text-xs leading-relaxed text-marca-950">
                    <p className="font-bold">Modo demonstração ativo</p>
                    <p className="mt-1 text-marca-900/80">
                      Sem Supabase configurado, os dados ficam apenas neste
                      navegador. Use as credenciais já preenchidas ou qualquer
                      e-mail válido com senha de 6+ caracteres.
                    </p>
                    <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-white/70 px-2 py-1 font-mono text-[10px] text-marca-800 ring-1 ring-marca-200">
                      <span>demo@prp.local</span>
                      <span className="text-marca-300">·</span>
                      <span>prp-demo-2026</span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={enviar} noValidate>
              {erro && (
                <div
                  className="flex items-start gap-2.5 rounded-xl border border-vinho-200 bg-vinho-50 px-3.5 py-3 text-xs font-medium text-vinho-800"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span>{erro}</span>
                </div>
              )}

              <Campo
                rotulo="E-mail"
                type="email"
                required
                autoComplete="email"
                placeholder="voce@clinica.com.br"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                icone={<Mail className="h-4 w-4" aria-hidden />}
              />

              <Campo
                rotulo="Senha"
                type={mostrarSenha ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Sua senha"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                icone={<LockKeyhole className="h-4 w-4" aria-hidden />}
                acao={
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((atual) => !atual)}
                    className="rounded-lg p-1.5 text-tinta-400 transition hover:bg-porcelana-100 hover:text-tinta-700"
                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-pressed={mostrarSenha}
                  >
                    {mostrarSenha ? (
                      <EyeOff className="h-4 w-4" aria-hidden />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden />
                    )}
                  </button>
                }
              />

              <Botao
                type="submit"
                variante="ouro"
                carregando={enviando}
                tamanho="lg"
                className="w-full"
              >
                Entrar
              </Botao>
            </form>

            <div className="mt-5 flex items-start gap-2 rounded-lg bg-porcelana-50 px-3 py-2.5 text-[11px] leading-relaxed text-tinta-500 ring-1 ring-porcelana-200">
              <ShieldCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-marca-600"
                aria-hidden
              />
              {modoDemo
                ? 'A autenticação real usa Supabase Auth + políticas RLS no PostgreSQL.'
                : 'Sessão protegida pelo Supabase Auth. Acesso registrado.'}
            </div>

            <p className="mt-5 text-center text-xs text-tinta-400">
              Esqueceu a senha? Solicite a redefinição ao administrador.
            </p>
          </div>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-tinta-400">
            Ao acessar, você confirma que possui autorização para manusear dados
            de pacientes e que seguirá as políticas de privacidade da clínica.
          </p>
        </div>
      </main>
    </div>
  )
}
