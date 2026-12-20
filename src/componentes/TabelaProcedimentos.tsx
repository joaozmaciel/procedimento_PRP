import { Ban, Lock, Pencil, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Procedimento, Usuario } from '../lib/tipos'
import { formatarData, formatarHorario } from '../lib/formatadores'
import { podeGerenciar } from '../lib/permissoes'
import { BotaoIcone } from './ui/Botao'

interface TabelaProcedimentosProps {
  procedimentos: Procedimento[]
  usuario: Usuario
  /** URL de retorno (com filtros) usada pelo formulário de edição. */
  retorno: string
  processandoId?: string | null
  aoCancelar: (procedimento: Procedimento) => void
  aoRestaurar: (procedimento: Procedimento) => void
}

export function TabelaProcedimentos({
  procedimentos,
  usuario,
  retorno,
  processandoId,
  aoCancelar,
  aoRestaurar,
}: TabelaProcedimentosProps) {
  return (
    <div className="overflow-x-auto">
      <table className="tabela-relatorio w-full min-w-[960px] table-fixed border-collapse text-left">
        <caption className="sr-only">
          Lista de procedimentos de PRP com data, horário, paciente, local,
          médico, assistente, anotações e ações
        </caption>
        <colgroup>
          <col className="w-[12%]" />
          <col className="w-[19%]" />
          <col className="w-[17%]" />
          <col className="w-[14%]" />
          <col className="w-[13%]" />
          <col className="w-[15%]" />
          <col className="w-[10%]" />
        </colgroup>
        <thead>
          <tr className="bg-tinta-950 text-white">
            <th
              scope="col"
              className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Data / Hora
            </th>
            <th
              scope="col"
              className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Paciente
            </th>
            <th
              scope="col"
              className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Local de Atendimento
            </th>
            <th
              scope="col"
              className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Médico
            </th>
            <th
              scope="col"
              className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Assistente
            </th>
            <th
              scope="col"
              className="px-3 py-3 align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Anotações
            </th>
            <th
              scope="col"
              className="px-2 py-3 text-right align-middle text-[8.5px] font-bold uppercase leading-tight tracking-[0.08em]"
            >
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {procedimentos.map((procedimento) => {
            const permitido = podeGerenciar(procedimento, usuario)
            const processando = processandoId === procedimento.id
            const cancelado = procedimento.status === 'cancelado'

            return (
              <tr
                key={procedimento.id}
                className={`border-b border-[#DCE5EA] transition last:border-b-0 hover:bg-marca-50/40 ${
                  cancelado
                    ? 'bg-vinho-50/50'
                    : 'even:bg-[#F1F6F9]'
                }`}
              >
                <td className="whitespace-nowrap px-3 py-3.5 align-middle text-[11px] font-semibold tabular-nums text-tinta-900">
                  <span className="inline-flex items-center gap-1.5">
                    <span>{formatarData(procedimento.data)}</span>
                    <span className="font-normal text-tinta-300">|</span>
                    <span className="font-medium text-tinta-600">
                      {formatarHorario(procedimento.horario)}
                    </span>
                  </span>
                </td>

                <td className="break-words px-3 py-3.5 align-middle">
                  <span className="text-[11px] font-semibold leading-snug text-tinta-950">
                    {procedimento.nome_paciente}
                  </span>
                  {cancelado && (
                    <span className="mt-1 block w-fit rounded-full bg-vinho-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-vinho-700 ring-1 ring-vinho-200">
                      Cancelado
                    </span>
                  )}
                </td>

                <td className="break-words px-3 py-3.5 align-middle text-[10.5px] leading-snug text-tinta-600">
                  {procedimento.local_atendimento}
                </td>

                <td className="break-words px-3 py-3.5 align-middle text-[10.5px] leading-snug text-tinta-600">
                  {procedimento.medico}
                </td>

                <td className="break-words px-3 py-3.5 align-middle text-[10.5px] leading-snug text-tinta-600">
                  {procedimento.assistente}
                </td>

                <td className="break-words px-3 py-3.5 align-middle text-[10.5px] leading-snug text-tinta-600">
                  {procedimento.anotacoes ? (
                    <span
                      className="block line-clamp-2"
                      title={procedimento.anotacoes}
                    >
                      {procedimento.anotacoes}
                    </span>
                  ) : (
                    <span className="text-tinta-300">—</span>
                  )}
                </td>

                <td className="whitespace-nowrap px-2 py-3.5 align-middle">
                  <div className="flex items-center justify-end gap-0.5">
                    {permitido ? (
                      <>
                        <Link
                          to={`/procedimentos/${procedimento.id}/editar`}
                          state={{ retorno }}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-tinta-400 transition hover:bg-marca-50 hover:text-marca-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-600"
                          aria-label={`Editar procedimento de ${procedimento.nome_paciente}`}
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" aria-hidden />
                        </Link>

                        {cancelado ? (
                          <BotaoIcone
                            rotulo={`Restaurar procedimento de ${procedimento.nome_paciente}`}
                            tom="marca"
                            disabled={processando}
                            onClick={() => aoRestaurar(procedimento)}
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden />
                          </BotaoIcone>
                        ) : (
                          <BotaoIcone
                            rotulo={`Cancelar procedimento de ${procedimento.nome_paciente}`}
                            tom="perigo"
                            disabled={processando}
                            onClick={() => aoCancelar(procedimento)}
                          >
                            <Ban className="h-4 w-4" aria-hidden />
                          </BotaoIcone>
                        )}
                      </>
                    ) : (
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-tinta-300"
                        title="Somente o criador do registro ou um administrador pode gerenciar."
                      >
                        <Lock className="h-4 w-4" aria-hidden />
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
