import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Botao } from './ui/Botao'
import { Modal } from './ui/Modal'

interface ModalConfirmacaoProps {
  aberto: boolean
  titulo: string
  descricao: ReactNode
  rotuloConfirmar: string
  variante?: 'perigo' | 'primario'
  processando?: boolean
  aoFechar: () => void
  aoConfirmar: () => void
  children?: ReactNode
}

export function ModalConfirmacao({
  aberto,
  titulo,
  descricao,
  rotuloConfirmar,
  variante = 'perigo',
  processando = false,
  aoFechar,
  aoConfirmar,
  children,
}: ModalConfirmacaoProps) {
  return (
    <Modal
      aberto={aberto}
      titulo={titulo}
      aoFechar={aoFechar}
      bloqueado={processando}
      rodape={
        <>
          <Botao
            variante="secundario"
            onClick={aoFechar}
            disabled={processando}
          >
            Voltar
          </Botao>
          <Botao
            variante={variante}
            onClick={aoConfirmar}
            carregando={processando}
          >
            {rotuloConfirmar}
          </Botao>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            variante === 'perigo'
              ? 'bg-vinho-50 text-vinho-600'
              : 'bg-marca-50 text-marca-700'
          }`}
        >
          <AlertTriangle className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 text-sm leading-relaxed text-tinta-600">
          {descricao}
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </Modal>
  )
}
