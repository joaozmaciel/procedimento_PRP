import { Ban, Clock3, Lock, MapPin, Pencil, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Procedimento, Usuario } from '../lib/tipos'
import { formatarData, formatarHorario, iniciais } from '../lib/formatadores'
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
      <table className="min-w-[1080px] w-full text-left text-sm">
        <caption className="sr-only">
          Lista de procedimentos de PRP com data, horário, paciente, local,
          médico, assistente, anotações e ações
        </caption>
        <thead className="bg-porcelana-100/70 text-[9px] uppercase tracking-[0.15em] text-tinta-500">
          <tr className="border-y border-porcelana-200">
            <th scope="col" className="whitespace-nowrap px-5 py-3 font-bold">
              Data
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3 font-bold">
              Horário
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Paciente
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Local de Atendimento
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Médico
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Assistente
            </th>
            <th scope="col" className="px-5 py-3 font-bold">
              Anotações
            </th>
            <th scope="col" className="px-5 py-3 text-right font-bold">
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
                className={`border-b border-porcelana-100 border-l-2 transition last:border-b-0 hover:bg-marca-50/40 ${
                  cancelado
                    ? 'border-l-vinho-300 bg-vinho-50/30'
                    : 'border-l-transparent odd:bg-white even:bg-porcelana-50/30'
                }`}
              >
                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <p className="text-[13px] font-semibold tabular-nums text-tinta-900">
                    {formatarData(procedimento.data)}
                  </p>
                  <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-tinta-400">
                    Atendimento
                  </p>
                </td>

                <td className="whitespace-nowrap px-3 py-4 align-middle">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-porcelana-50 px-2 py-1 text-[11px] font-semibold tabular-nums text-tinta-700 ring-1 ring-porcelana-200">
                    <Clock3 className="h-3 w-3 text-marca-600" aria-hidden />
                    {formatarHorario(procedimento.horario)}
                  </span>
                </td>

                <td className="min-w-[220px] px-5 py-4 align-middle">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ring-1 ${
                        cancelado
                          ? 'bg-vinho-100 text-vinho-700 ring-vinho-200'
                          : 'bg-gradient-to-br from-marca-100 to-marca-200 text-marca-800 ring-marca-300/60'
                      }`}
                      aria-hidden
                    >
                      {iniciais(procedimento.nome_paciente)}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-tinta-900">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            cancelado ? 'bg-vinho-500' : 'bg-emerald-500'
                          }`}
                          aria-hidden
                        />
                        <span className="truncate">
                          {procedimento.nome_paciente}
                        </span>
                        <span className="sr-only">
                          {cancelado ? 'Cancelado' : 'Ativo'}
                        </span>
                      </p>
                      {cancelado ? (
                        <span className="mt-1 inline-flex rounded-full bg-vinho-100/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-vinho-700">
                          Cancelado
                        </span>
                      ) : (
                        <p className="mt-0.5 text-[10px] text-tinta-400">
                          Registro ativo
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="max-w-[200px] px-5 py-4 align-middle">
                  <span className="flex items-start gap-1.5 text-[12px] leading-relaxed text-tinta-600">
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-marca-500"
                      aria-hidden
                    />
                    <span className="block line-clamp-2">
                      {procedimento.local_atendimento}
                    </span>
                  </span>
                </td>

                <td className="max-w-[160px] px-5 py-4 align-middle">
                  <p
                    className="truncate text-[12px] font-medium text-tinta-700"
                    title={procedimento.medico}
                  >
                    {procedimento.medico}
                  </p>
                </td>

                <td className="max-w-[160px] px-5 py-4 align-middle">
                  <p
                    className="truncate text-[12px] text-tinta-600"
                    title={procedimento.assistente}
                  >
                    {procedimento.assistente}
                  </p>
                </td>

                <td className="max-w-[250px] px-5 py-4 align-middle">
                  {procedimento.anotacoes ? (
                    <div
                      className="max-h-12 overflow-hidden rounded-lg bg-porcelana-50/90 px-2.5 py-1.5 ring-1 ring-porcelana-200/80"
                      title={procedimento.anotacoes}
                    >
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-tinta-600">
                        {procedimento.anotacoes}
                      </p>
                    </div>
                  ) : (
                    <span className="text-tinta-300">—</span>
                  )}
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <div className="flex items-center justify-end gap-1">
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
