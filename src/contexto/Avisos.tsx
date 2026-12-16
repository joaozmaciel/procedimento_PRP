/**
 * Avisos rápidos (toasts) para feedback de ações.
 * A região usa aria-live para ser anunciada por leitores de tela.
 */
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

type TipoAviso = 'sucesso' | 'erro' | 'info'

interface Aviso {
  id: string
  tipo: TipoAviso
  mensagem: string
}

interface ContextoAvisos {
  notificar: (mensagem: string, tipo?: TipoAviso) => void
}

const Contexto = createContext<ContextoAvisos | null>(null)

const estilos: Record<TipoAviso, string> = {
  sucesso: 'border-emerald-200 bg-white text-emerald-900',
  erro: 'border-vinho-200 bg-white text-vinho-800',
  info: 'border-tinta-200 bg-white text-tinta-800',
}

function Icone({ tipo }: { tipo: TipoAviso }) {
  if (tipo === 'sucesso') {
    return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
  }
  if (tipo === 'erro') {
    return <AlertCircle className="h-5 w-5 shrink-0 text-vinho-600" aria-hidden />
  }
  return <Info className="h-5 w-5 shrink-0 text-marca-600" aria-hidden />
}

function novoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function ProvedorAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])

  const remover = useCallback((id: string) => {
    setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id))
  }, [])

  const notificar = useCallback(
    (mensagem: string, tipo: TipoAviso = 'sucesso') => {
      const id = novoId()
      setAvisos((atuais) => [...atuais, { id, tipo, mensagem }])
      window.setTimeout(() => remover(id), 5000)
    },
    [remover],
  )

  return (
    <Contexto.Provider value={{ notificar }}>
      {children}
      <div
        className="nao-imprimir pointer-events-none fixed inset-x-0 top-4 z-[70] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6"
        role="status"
        aria-live="polite"
      >
        {avisos.map((aviso) => (
          <div
            key={aviso.id}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border p-4 shadow-xl shadow-tinta-950/5 ${estilos[aviso.tipo]}`}
          >
            <Icone tipo={aviso.tipo} />
            <p className="flex-1 text-sm font-medium leading-5">{aviso.mensagem}</p>
            <button
              type="button"
              onClick={() => remover(aviso.id)}
              className="rounded-lg p-1 text-tinta-400 transition hover:bg-porcelana-100 hover:text-tinta-600"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </Contexto.Provider>
  )
}

export function useAvisos(): ContextoAvisos {
  const contexto = useContext(Contexto)
  if (!contexto) {
    throw new Error('useAvisos deve ser usado dentro de ProvedorAvisos.')
  }
  return contexto
}
