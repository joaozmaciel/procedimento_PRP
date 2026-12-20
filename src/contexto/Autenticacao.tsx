/**
 * Contexto de autenticação.
 *
 * Produção: Supabase Auth (e-mail + senha) e perfil carregado de `public.perfis`.
 * Demonstração: sessão fictícia salva no localStorage, sem acesso a dados reais.
 */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { modoDemo, supabase } from '../lib/supabase'
import type { PapelUsuario, Usuario } from '../lib/tipos'

const CHAVE_SESSAO_DEMO = 'prp:sessao-demo:v1'

interface ContextoAutenticacao {
  usuario: Usuario | null
  carregando: boolean
  entrar: (email: string, senha: string) => Promise<void>
  sair: () => Promise<void>
}

const Contexto = createContext<ContextoAutenticacao | null>(null)

function nomePorEmail(email: string): string {
  const prefixo = email.split('@')[0].replace(/[._-]+/g, ' ')
  return prefixo
    .split(' ')
    .filter(Boolean)
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join(' ')
}

function usuarioDemo(email: string): Usuario {
  return {
    id: 'demo-admin',
    email,
    nome: nomePorEmail(email),
    papel: 'admin',
  }
}

async function carregarPerfil(user: User): Promise<Usuario> {
  const email = user.email ?? ''
  try {
    const { data, error } = await supabase!
      .from('perfis')
      .select('nome, papel')
      .eq('id', user.id)
      .maybeSingle()

    if (error) {
      console.warn('Não foi possível carregar o perfil:', error.message)
    }

    const perfil = data as { nome?: string; papel?: PapelUsuario } | null
    return {
      id: user.id,
      email,
      nome:
        perfil?.nome?.trim() ||
        (user.user_metadata?.nome as string | undefined) ||
        nomePorEmail(email),
      papel: perfil?.papel ?? 'profissional',
    }
  } catch (erro) {
    console.warn('Falha ao carregar perfil:', erro)
    return {
      id: user.id,
      email,
      nome: nomePorEmail(email),
      papel: 'profissional',
    }
  }
}

function traduzirErroLogin(mensagem: string): string {
  const texto = mensagem.toLowerCase()
  if (texto.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.'
  }
  if (texto.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de entrar.'
  }
  if (texto.includes('too many requests')) {
    return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
  }
  if (texto.includes('failed to fetch')) {
    return 'Não foi possível conectar ao serviço. Verifique sua internet.'
  }
  return 'Não foi possível entrar. Tente novamente.'
}

export function ProvedorAutenticacao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    if (modoDemo) {
      try {
        const bruto = window.localStorage.getItem(CHAVE_SESSAO_DEMO)
        if (bruto) {
          const sessao = JSON.parse(bruto) as Usuario
          if (sessao?.id && sessao?.email) setUsuario(sessao)
        }
      } catch {
        window.localStorage.removeItem(CHAVE_SESSAO_DEMO)
      }
      setCarregando(false)
      return
    }

    if (!supabase) {
      setCarregando(false)
      return
    }

    let ativo = true
    const cliente = supabase

    cliente.auth
      .getSession()
      .then(async ({ data }) => {
        if (!ativo) return
        if (data.session?.user) {
          const perfil = await carregarPerfil(data.session.user)
          if (ativo) setUsuario(perfil)
        }
        if (ativo) setCarregando(false)
      })
      .catch((erro) => {
        console.error('Falha ao restaurar sessão:', erro)
        if (ativo) setCarregando(false)
      })

    // Mantém a interface sincronizada com login/logout/refresh de token.
    const { data: assinatura } = cliente.auth.onAuthStateChange(
      (evento, sessao) => {
        if (!ativo) return
        if (!sessao?.user) {
          setUsuario(null)
          setCarregando(false)
          return
        }
        if (evento === 'SIGNED_IN' || evento === 'TOKEN_REFRESHED') {
          // Evita deadlock: não aguardar chamadas Supabase dentro do callback.
          window.setTimeout(() => {
            carregarPerfil(sessao.user)
              .then((perfil) => {
                if (ativo) setUsuario(perfil)
              })
              .catch((erro) => console.warn('Falha ao atualizar perfil:', erro))
          }, 0)
        }
      },
    )

    return () => {
      ativo = false
      assinatura.subscription.unsubscribe()
    }
  }, [])

  async function entrar(email: string, senha: string): Promise<void> {
    const emailLimpo = email.trim().toLowerCase()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      throw new Error('Informe um e-mail válido.')
    }
    if (senha.length < 6) {
      throw new Error('A senha deve ter pelo menos 6 caracteres.')
    }

    if (modoDemo) {
      await new Promise((resolve) => window.setTimeout(resolve, 350))
      const sessao = usuarioDemo(emailLimpo)
      window.localStorage.setItem(CHAVE_SESSAO_DEMO, JSON.stringify(sessao))
      setUsuario(sessao)
      return
    }

    if (!supabase) {
      throw new Error(
        'Serviço de autenticação indisponível. Tente novamente mais tarde.',
      )
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailLimpo,
      password: senha,
    })

    if (error) throw new Error(traduzirErroLogin(error.message))
    if (data.user) setUsuario(await carregarPerfil(data.user))
  }

  async function sair(): Promise<void> {
    if (modoDemo) {
      window.localStorage.removeItem(CHAVE_SESSAO_DEMO)
      setUsuario(null)
      return
    }
    if (!supabase) {
      setUsuario(null)
      return
    }
    await supabase.auth.signOut()
    setUsuario(null)
  }

  return (
    <Contexto.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </Contexto.Provider>
  )
}

export function useAutenticacao(): ContextoAutenticacao {
  const contexto = useContext(Contexto)
  if (!contexto) {
    throw new Error('useAutenticacao deve ser usado dentro de ProvedorAutenticacao.')
  }
  return contexto
}
