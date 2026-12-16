import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { ChevronDown } from 'lucide-react'

const rotuloClasse =
  'mb-1.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-tinta-600'

function classesControle(erro?: string): string {
  return [
    'w-full rounded-xl border bg-white/90 px-3.5 py-2.5 text-sm text-tinta-900 shadow-[0_1px_1px_rgba(11,29,42,0.03)] outline-none transition placeholder:text-tinta-300',
    erro
      ? 'border-vinho-300 focus:border-vinho-500 focus:ring-4 focus:ring-vinho-500/10'
      : 'border-porcelana-300 hover:border-porcelana-400 focus:border-marca-500 focus:ring-4 focus:ring-marca-500/10',
    'disabled:cursor-not-allowed disabled:bg-porcelana-50 disabled:text-tinta-500',
  ].join(' ')
}

interface RotuloProps {
  id: string
  rotulo: string
  obrigatorio?: boolean
}

function Rotulo({ id, rotulo, obrigatorio }: RotuloProps) {
  return (
    <label htmlFor={id} className={rotuloClasse}>
      {rotulo}
      {obrigatorio && (
        <>
          <span className="ml-1 text-vinho-500" aria-hidden>
            *
          </span>
          <span className="sr-only"> (obrigatório)</span>
        </>
      )}
    </label>
  )
}

function Mensagem({
  id,
  erro,
  dica,
}: {
  id: string
  erro?: string
  dica?: string
}) {
  if (erro) {
    return (
      <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-vinho-700">
        {erro}
      </p>
    )
  }
  if (dica) {
    return (
      <p id={id} className="mt-1.5 text-xs text-tinta-500">
        {dica}
      </p>
    )
  }
  return null
}

interface CampoProps extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string
  erro?: string
  dica?: string
  obrigatorio?: boolean
  icone?: ReactNode
  acao?: ReactNode
  inputClassName?: string
  /** Aplicado ao contêiner externo (útil para grids). */
  className?: string
}

export const Campo = forwardRef<HTMLInputElement, CampoProps>(
  function Campo(
    {
      rotulo,
      erro,
      dica,
      obrigatorio,
      icone,
      acao,
      inputClassName = '',
      className = '',
      id,
      ...props
    },
    ref,
  ) {
    const gerado = useId()
    const campoId = id ?? gerado
    const descricaoId = `${campoId}-descricao`
    const temDescricao = Boolean(erro || dica)

    return (
      <div className={className}>
        <Rotulo id={campoId} rotulo={rotulo} obrigatorio={obrigatorio} />
        <div className="relative">
          {icone && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-tinta-300">
              {icone}
            </span>
          )}
          <input
            ref={ref}
            id={campoId}
            className={`${classesControle(erro)} ${icone ? 'pl-10' : ''} ${acao ? 'pr-10' : ''} ${inputClassName}`}
            aria-invalid={Boolean(erro)}
            aria-describedby={temDescricao ? descricaoId : undefined}
            {...props}
          />
          {acao && (
            <span className="absolute inset-y-0 right-0 flex w-10 items-center justify-center">
              {acao}
            </span>
          )}
        </div>
        {temDescricao && (
          <Mensagem id={descricaoId} erro={erro} dica={dica} />
        )}
      </div>
    )
  },
)

interface CampoSelecaoProps extends SelectHTMLAttributes<HTMLSelectElement> {
  rotulo: string
  erro?: string
  dica?: string
  obrigatorio?: boolean
  children: ReactNode
  className?: string
}

export const CampoSelecao = forwardRef<HTMLSelectElement, CampoSelecaoProps>(
  function CampoSelecao(
    {
      rotulo,
      erro,
      dica,
      obrigatorio,
      children,
      className = '',
      id,
      ...props
    },
    ref,
  ) {
    const gerado = useId()
    const campoId = id ?? gerado
    const descricaoId = `${campoId}-descricao`
    const temDescricao = Boolean(erro || dica)

    return (
      <div className={className}>
        <Rotulo id={campoId} rotulo={rotulo} obrigatorio={obrigatorio} />
        <div className="relative">
          <select
            ref={ref}
            id={campoId}
            className={`${classesControle(erro)} appearance-none pr-10`}
            aria-invalid={Boolean(erro)}
            aria-required={obrigatorio || undefined}
            aria-describedby={temDescricao ? descricaoId : undefined}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-400"
            aria-hidden
          />
        </div>
        {temDescricao && (
          <Mensagem id={descricaoId} erro={erro} dica={dica} />
        )}
      </div>
    )
  },
)

interface CampoAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  rotulo: string
  erro?: string
  dica?: string
  obrigatorio?: boolean
  className?: string
}

export const CampoArea = forwardRef<HTMLTextAreaElement, CampoAreaProps>(
  function CampoArea(
    {
      rotulo,
      erro,
      dica,
      obrigatorio,
      className = '',
      id,
      rows = 4,
      ...props
    },
    ref,
  ) {
    const gerado = useId()
    const campoId = id ?? gerado
    const descricaoId = `${campoId}-descricao`
    const temDescricao = Boolean(erro || dica)

    return (
      <div className={className}>
        <Rotulo id={campoId} rotulo={rotulo} obrigatorio={obrigatorio} />
        <textarea
          ref={ref}
          id={campoId}
          rows={rows}
          className={`${classesControle(erro)} resize-y leading-relaxed`}
          aria-invalid={Boolean(erro)}
          aria-required={obrigatorio || undefined}
          aria-describedby={temDescricao ? descricaoId : undefined}
          {...props}
        />
        {temDescricao && (
          <Mensagem id={descricaoId} erro={erro} dica={dica} />
        )}
      </div>
    )
  },
)
