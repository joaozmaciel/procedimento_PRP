import { useEffect, useState } from 'react'
import { Eye, FileDown, FileSpreadsheet, Printer, ShieldAlert } from 'lucide-react'
import type { FormatoExportacao, Procedimento } from '../lib/tipos'
import { formatarData } from '../lib/formatadores'
import { Botao } from './ui/Botao'
import { CampoSelecao } from './ui/Campo'
import { Modal } from './ui/Modal'

interface ModalExportacaoProps {
  aberto: boolean
  formato: FormatoExportacao
  totalRegistros: number
  processando: boolean
  /** Primeiros registros apenas para a prévia visual do documento. */
  amostra?: Procedimento[]
  periodo?: string
  aoFechar: () => void
  aoConfirmar: (finalidade: string) => void
}

const FINALIDADES = [
  'Relatório assistencial',
  'Auditoria interna',
  'Pesquisa autorizada',
  'Solicitação do paciente',
  'Outro',
]

const formatos: Record<
  FormatoExportacao,
  {
    titulo: string
    rotulo: string
    descricao: string
    botao: string
    Icone: typeof FileDown
  }
> = {
  csv: {
    titulo: 'Exportar CSV',
    rotulo: 'CSV (Excel)',
    descricao: 'Arquivo leve, separado por ponto e vírgula, com BOM UTF-8.',
    botao: 'Baixar CSV',
    Icone: FileDown,
  },
  xlsx: {
    titulo: 'Exportar XLSX',
    rotulo: 'XLSX (Excel)',
    descricao: 'Pasta de trabalho com as abas Relatório e Resumos.',
    botao: 'Baixar XLSX',
    Icone: FileSpreadsheet,
  },
  pdf: {
    titulo: 'Gerar PDF / imprimir',
    rotulo: 'PDF / impressão',
    descricao: 'Documento A4 paisagem, sem menus, filtros ou botões.',
    botao: 'Abrir impressão',
    Icone: Printer,
  },
}

export function ModalExportacao({
  aberto,
  formato,
  totalRegistros,
  processando,
  amostra = [],
  periodo,
  aoFechar,
  aoConfirmar,
}: ModalExportacaoProps) {
  const [finalidade, setFinalidade] = useState('')
  const [confirmado, setConfirmado] = useState(false)

  // Limpa o formulário sempre que o modal é reaberto ou o formato muda.
  useEffect(() => {
    if (aberto) {
      setFinalidade('')
      setConfirmado(false)
    }
  }, [aberto, formato])

  const info = formatos[formato]
  const Icone = info.Icone
  const pronto = Boolean(finalidade) && confirmado && !processando
  const restantes = Math.max(0, totalRegistros - amostra.length)

  return (
    <Modal
      aberto={aberto}
      titulo={info.titulo}
      descricao="A exportação contém dados pessoais de pacientes e será registrada para auditoria."
      aoFechar={aoFechar}
      bloqueado={processando}
      largura="lg"
      rodape={
        <>
          <Botao variante="secundario" onClick={aoFechar} disabled={processando}>
            Cancelar
          </Botao>
          <Botao
            variante={formato === 'pdf' ? 'primario' : 'ouro'}
            onClick={() => aoConfirmar(finalidade)}
            disabled={!pronto}
            carregando={processando}
          >
            <Icone className="h-4 w-4" aria-hidden />
            {info.botao}
          </Botao>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-marca-200 bg-marca-50/70 p-3.5 text-marca-950">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-marca-700"
            aria-hidden
          />
          <div className="text-xs leading-relaxed">
            <p className="font-semibold">Dados sensíveis (LGPD)</p>
            <p className="mt-1">
              O arquivo ficará fora do controle do sistema. Salve em local
              seguro, restrinja o acesso e não compartilhe por canais
              inseguros. Esta exportação será registrada.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-porcelana-200 bg-porcelana-50/60 px-4 py-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-tinta-500">
              Formato
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-marca-200 bg-white px-2.5 py-1 text-[11px] font-bold text-marca-800">
              <Icone className="h-3.5 w-3.5" aria-hidden />
              {info.rotulo}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-tinta-500">
            {info.descricao}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-porcelana-200 pt-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-tinta-500">
              Registros
            </span>
            <span className="font-display text-lg font-extrabold tabular-nums text-tinta-950">
              {totalRegistros}
            </span>
          </div>
        </div>

        {amostra.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-tinta-500">
              <Eye className="h-3.5 w-3.5 text-marca-600" aria-hidden />
              Prévia do documento
            </p>
            <div className="overflow-hidden rounded-xl border border-porcelana-200 bg-white shadow-sm">
              <div className="h-1 bg-gradient-to-r from-marca-400 via-marca-500 to-tinta-900" />
              <div className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-[13px] font-extrabold leading-none text-tinta-950">
                      PROCEDIMENTO <span className="text-marca-600">PRP</span>
                    </p>
                    <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.2em] text-marca-700">
                      Plasma Rico em Plaquetas · VMclínica
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-[8px] text-tinta-400">
                    {periodo ?? 'Período completo'}
                    <br />1 página · A4 paisagem
                  </p>
                </div>

                <table className="mt-2.5 w-full border-collapse text-left text-[8px]">
                  <thead>
                    <tr className="border-y border-porcelana-200 bg-porcelana-50 text-[7px] uppercase tracking-wide text-tinta-500">
                      <th className="px-1.5 py-1 font-bold">Data</th>
                      <th className="px-1.5 py-1 font-bold">Paciente</th>
                      <th className="px-1.5 py-1 font-bold">Médico</th>
                      <th className="px-1.5 py-1 text-right font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {amostra.slice(0, 3).map((linha) => (
                      <tr
                        key={linha.id}
                        className="border-b border-porcelana-100 last:border-0"
                      >
                        <td className="whitespace-nowrap px-1.5 py-1 tabular-nums text-tinta-500">
                          {formatarData(linha.data)}
                        </td>
                        <td className="max-w-[140px] truncate px-1.5 py-1 font-semibold text-tinta-800">
                          {linha.nome_paciente}
                        </td>
                        <td className="max-w-[120px] truncate px-1.5 py-1 text-tinta-500">
                          {linha.medico}
                        </td>
                        <td className="px-1.5 py-1 text-right text-tinta-500">
                          {linha.status === 'ativo' ? 'Ativo' : 'Cancelado'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <p className="mt-2 flex items-center justify-between text-[7.5px] text-tinta-400">
                  <span>Documento confidencial — LGPD</span>
                  <span>
                    {restantes > 0
                      ? `+ ${restantes} registro${restantes === 1 ? '' : 's'}`
                      : `${totalRegistros} registro${totalRegistros === 1 ? '' : 's'}`}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        <CampoSelecao
          rotulo="Finalidade da exportação"
          obrigatorio
          value={finalidade}
          onChange={(evento) => setFinalidade(evento.target.value)}
        >
          <option value="">Selecione a finalidade…</option>
          {FINALIDADES.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </CampoSelecao>

        {formato === 'pdf' && (
          <p className="rounded-lg bg-porcelana-50 px-3 py-2 text-xs leading-relaxed text-tinta-500 ring-1 ring-porcelana-200">
            Na janela de impressão, escolha <strong>Salvar como PDF</strong> para
            gerar o arquivo. O layout já está preparado sem menus e botões.
          </p>
        )}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-porcelana-200 p-3.5 text-xs leading-relaxed text-tinta-600 transition hover:bg-porcelana-50">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-porcelana-300 accent-marca-600"
            checked={confirmado}
            onChange={(evento) => setConfirmado(evento.target.checked)}
          />
          Confirmo que tenho autorização para exportar estes dados e que
          armazenarei o arquivo em local seguro.
        </label>
      </div>
    </Modal>
  )
}
