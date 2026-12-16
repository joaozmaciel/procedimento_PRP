import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  CalendarDays,
  ClipboardCheck,
  Info,
  Lock,
  Save,
  ShieldCheck,
} from 'lucide-react'
import { useAutenticacao } from '../contexto/Autenticacao'
import { useAvisos } from '../contexto/Avisos'
import { repositorio } from '../lib/dados/repositorio'
import {
  esquemaProcedimento,
  formularioVazio,
  type FormularioProcedimento,
} from '../lib/validacao'
import type {
  DadosProcedimento,
  OpcoesFiltros,
  StatusProcedimento,
} from '../lib/tipos'
import { mensagemDeErro } from '../lib/erros'
import { podeGerenciar } from '../lib/permissoes'
import { CabecalhoPagina } from '../componentes/ui/CabecalhoPagina'
import { Botao, classesBotao } from '../componentes/ui/Botao'
import { Campo, CampoArea } from '../componentes/ui/Campo'
import { AvisoSensivel } from '../componentes/ui/AvisoSensivel'
import { EstadoVazio, Girando } from '../componentes/ui/Carregando'
import { EtiquetaStatus } from '../componentes/ui/EtiquetaStatus'

const OPCOES_VAZIAS: OpcoesFiltros = {
  locais: [],
  medicos: [],
  assistentes: [],
}

export function PaginaProcedimentoFormulario() {
  const { id } = useParams<{ id: string }>()
  const editando = Boolean(id)
  const navigate = useNavigate()
  const location = useLocation()
  const retorno =
    (location.state as { retorno?: string } | null)?.retorno ??
    '/procedimentos'
  const { usuario } = useAutenticacao()
  const { notificar } = useAvisos()

  const [carregando, setCarregando] = useState(editando)
  const [erroCarga, setErroCarga] = useState('')
  const [naoEncontrado, setNaoEncontrado] = useState(false)
  const [podeEditar, setPodeEditar] = useState(!editando)
  const [statusAtual, setStatusAtual] = useState<StatusProcedimento>('ativo')
  const [opcoes, setOpcoes] = useState<OpcoesFiltros>(OPCOES_VAZIAS)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormularioProcedimento>({
    resolver: zodResolver(esquemaProcedimento),
    defaultValues: formularioVazio,
    mode: 'onBlur',
  })

  const anotacoes = watch('anotacoes') ?? ''

  useEffect(() => {
    let ativo = true

    repositorio
      .opcoes()
      .then((resposta) => {
        if (ativo) setOpcoes(resposta)
      })
      .catch((falha) => console.warn('Falha ao carregar sugestões:', falha))

    if (!id) {
      setCarregando(false)
      return () => {
        ativo = false
      }
    }

    setCarregando(true)
    repositorio
      .obter(id)
      .then((procedimento) => {
        if (!ativo) return
        if (!procedimento) {
          setNaoEncontrado(true)
          return
        }

        setStatusAtual(procedimento.status)
        setPodeEditar(podeGerenciar(procedimento, usuario))
        reset({
          data: procedimento.data,
          horario: procedimento.horario.slice(0, 5),
          nome_paciente: procedimento.nome_paciente,
          local_atendimento: procedimento.local_atendimento,
          medico: procedimento.medico,
          assistente: procedimento.assistente,
          anotacoes: procedimento.anotacoes ?? '',
        })
      })
      .catch((falha) => {
        if (ativo) setErroCarga(mensagemDeErro(falha))
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [id, reset, usuario])

  if (!usuario) return null
  const usuarioId = usuario.id

  async function salvar(valores: FormularioProcedimento) {
    const dados: DadosProcedimento = {
      data: valores.data,
      horario: valores.horario,
      nome_paciente: valores.nome_paciente,
      local_atendimento: valores.local_atendimento,
      medico: valores.medico,
      assistente: valores.assistente,
      anotacoes: valores.anotacoes ?? '',
    }

    try {
      if (id) {
        await repositorio.atualizar(id, dados, usuarioId)
        notificar('Procedimento atualizado com sucesso.', 'sucesso')
      } else {
        await repositorio.criar(dados, usuarioId)
        notificar('Procedimento cadastrado com sucesso.', 'sucesso')
      }
      navigate(retorno)
    } catch (falha) {
      notificar(mensagemDeErro(falha), 'erro')
    }
  }

  if (carregando) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-tinta-500">
        <Girando className="h-6 w-6 text-marca-600" />
        Carregando procedimento…
      </div>
    )
  }

  if (naoEncontrado) {
    return (
      <div className="rounded-2xl border border-porcelana-200 bg-white shadow-sm">
        <EstadoVazio
          icone={<CalendarDays className="h-6 w-6" aria-hidden />}
          titulo="Procedimento não encontrado"
          descricao="O registro pode ter sido removido ou o link está incorreto."
        >
          <Link to={retorno} className={classesBotao('secundario')}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar para a listagem
          </Link>
        </EstadoVazio>
      </div>
    )
  }

  if (erroCarga) {
    return (
      <div className="rounded-2xl border border-vinho-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-vinho-700">{erroCarga}</p>
        <Link
          to={retorno}
          className={`${classesBotao('secundario')} mt-4`}
        >
          Voltar para a listagem
        </Link>
      </div>
    )
  }

  if (!podeEditar) {
    return (
      <div className="rounded-2xl border border-porcelana-200 bg-white shadow-sm">
        <EstadoVazio
          icone={<Lock className="h-6 w-6" aria-hidden />}
          titulo="Acesso restrito a este registro"
          descricao="Somente o profissional que criou o procedimento ou um administrador pode editá-lo."
        >
          <Link to={retorno} className={classesBotao('secundario')}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar para a listagem
          </Link>
        </EstadoVazio>
      </div>
    )
  }

  return (
    <div>
      <Link
        to={retorno}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-tinta-500 transition hover:text-tinta-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Voltar para procedimentos
      </Link>

      <CabecalhoPagina
        titulo={editando ? 'Editar procedimento' : 'Novo procedimento'}
        descricao={
          editando
            ? 'Atualize as informações do atendimento. As alterações são registradas.'
            : 'Preencha os dados do atendimento de Plasma Rico em Plaquetas.'
        }
      >
        {editando && <EtiquetaStatus status={statusAtual} />}
      </CabecalhoPagina>

      {statusAtual === 'cancelado' && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-vinho-200 bg-vinho-50 px-4 py-3 text-xs leading-relaxed text-vinho-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            Este procedimento está cancelado. Editar os dados não o reativa.
            Para reativá-lo, use a ação <strong>Restaurar</strong> na listagem.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit(salvar)}
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]"
        noValidate
      >
        <div className="space-y-5">
          <section className="rounded-2xl border border-porcelana-200 bg-white shadow-[0_1px_2px_rgba(11,29,42,0.04)]">
            <div className="border-b border-porcelana-200/80 px-5 py-4 sm:px-6">
              <h2 className="font-display text-sm font-extrabold text-tinta-950">
                Paciente e agendamento
              </h2>
              <p className="mt-0.5 text-xs text-tinta-500">
                Campos com <span className="font-semibold text-vinho-500">*</span>{' '}
                são obrigatórios.
              </p>
            </div>

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
              <Campo
                rotulo="Data do procedimento"
                type="date"
                obrigatorio
                erro={errors.data?.message}
                {...register('data')}
              />
              <Campo
                rotulo="Horário"
                type="time"
                obrigatorio
                erro={errors.horario?.message}
                {...register('horario')}
              />
              <Campo
                className="sm:col-span-2"
                rotulo="Nome completo do paciente"
                obrigatorio
                placeholder="Ex.: Maria Oliveira da Silva"
                autoComplete="off"
                maxLength={160}
                erro={errors.nome_paciente?.message}
                {...register('nome_paciente')}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-porcelana-200 bg-white shadow-[0_1px_2px_rgba(11,29,42,0.04)]">
            <div className="border-b border-porcelana-200/80 px-5 py-4 sm:px-6">
              <h2 className="font-display text-sm font-extrabold text-tinta-950">
                Local e equipe
              </h2>
              <p className="mt-0.5 text-xs text-tinta-500">
                Digite para reutilizar locais e profissionais já cadastrados.
              </p>
            </div>

            <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
              <Campo
                className="sm:col-span-2"
                rotulo="Local de atendimento"
                obrigatorio
                placeholder="Clínica, unidade ou sala"
                list="sugestoes-locais"
                maxLength={120}
                erro={errors.local_atendimento?.message}
                {...register('local_atendimento')}
              />
              <datalist id="sugestoes-locais">
                {opcoes.locais.map((local) => (
                  <option key={local} value={local} />
                ))}
              </datalist>

              <Campo
                rotulo="Médico responsável"
                obrigatorio
                placeholder="Nome do médico"
                list="sugestoes-medicos"
                maxLength={120}
                erro={errors.medico?.message}
                {...register('medico')}
              />
              <datalist id="sugestoes-medicos">
                {opcoes.medicos.map((medico) => (
                  <option key={medico} value={medico} />
                ))}
              </datalist>

              <Campo
                rotulo="Assistente / equipe de apoio"
                obrigatorio
                placeholder="Nome do assistente ou equipe"
                list="sugestoes-assistentes"
                maxLength={120}
                erro={errors.assistente?.message}
                {...register('assistente')}
              />
              <datalist id="sugestoes-assistentes">
                {opcoes.assistentes.map((assistente) => (
                  <option key={assistente} value={assistente} />
                ))}
              </datalist>
            </div>
          </section>

          <section className="rounded-2xl border border-porcelana-200 bg-white shadow-[0_1px_2px_rgba(11,29,42,0.04)]">
            <div className="border-b border-porcelana-200/80 px-5 py-4 sm:px-6">
              <h2 className="font-display text-sm font-extrabold text-tinta-950">
                Observações
              </h2>
              <p className="mt-0.5 text-xs text-tinta-500">
                Registre apenas informações relevantes ao procedimento.
              </p>
            </div>

            <div className="px-5 py-5 sm:px-6">
              <CampoArea
                rotulo="Anotações do procedimento"
                placeholder="Ex.: área tratada, intercorrências, orientações ao paciente…"
                maxLength={2000}
                erro={errors.anotacoes?.message}
                dica={`${anotacoes.length}/2000 caracteres`}
                {...register('anotacoes')}
              />
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-porcelana-200 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(11,29,42,0.04)] sm:flex-row sm:justify-end">
            <Link
              to={retorno}
              className={classesBotao('secundario')}
            >
              Cancelar
            </Link>
            <Botao
              type="submit"
              carregando={isSubmitting}
              disabled={isSubmitting}
            >
              <Save className="h-4 w-4" aria-hidden />
              {editando ? 'Salvar alterações' : 'Cadastrar procedimento'}
            </Botao>
          </div>
        </div>

        <aside className="space-y-4">
          <AvisoSensivel />

          <div className="rounded-2xl border border-porcelana-200 bg-white p-5 shadow-[0_1px_2px_rgba(11,29,42,0.04)]">
            <div className="flex items-center gap-2 text-tinta-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-marca-50 text-marca-700 ring-1 ring-marca-200/60">
                <ClipboardCheck className="h-4 w-4" aria-hidden />
              </span>
              <h2 className="font-display text-sm font-extrabold">
                Boas práticas de registro
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-tinta-600">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-marca-500" />
                Confira o nome completo do paciente antes de salvar.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-marca-500" />
                Descreva intercorrências e orientações dadas no atendimento.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-marca-500" />
                Evite incluir dados pessoais desnecessários nas anotações.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-marca-500" />
                Registros cancelados permanecem no histórico para auditoria.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-porcelana-200 bg-porcelana-50/70 p-5">
            <div className="flex items-center gap-2 text-tinta-700">
              <ShieldCheck className="h-4 w-4 text-marca-600" aria-hidden />
              <p className="text-xs font-bold">Rastreabilidade</p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-tinta-500">
              O sistema registra quem criou e quem atualizou o procedimento,
              além dos horários de criação e edição.
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}
