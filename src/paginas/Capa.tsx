import {
  CalendarCheck2,
  ClipboardList,
  FileBarChart2,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react'
import { IconePRP } from '../componentes/ui/IconePRP'

/**
 * Capa institucional do PROCEDIMENTO PRP — material de apresentação.
 * Não faz parte da navegação do produto; é renderizada pela rota /capa.
 */

const destaques = [
  {
    icone: CalendarCheck2,
    titulo: 'Registro clínico completo',
    texto: 'Paciente, local, equipe e anotações em um só lugar.',
  },
  {
    icone: FileBarChart2,
    titulo: 'Relatórios executivos',
    texto: 'Consolidados por período, local, médico e assistente.',
  },
  {
    icone: ShieldCheck,
    titulo: 'Exportação auditada',
    texto: 'PDF, XLSX e CSV com trilha de auditoria.',
  },
]

const campos = [
  'Data',
  'Horário',
  'Nome do Paciente',
  'Local de Atendimento',
  'Médico',
  'Assistente',
  'Anotações',
]

const resumos = [
  { rotulo: 'Procedimentos', valor: '17', icone: ClipboardList },
  { rotulo: 'Locais', valor: '6', icone: MapPin },
  { rotulo: 'Médicos', valor: '5', icone: Stethoscope },
  { rotulo: 'Assistentes', valor: '8', icone: Users },
]

export function PaginaCapa() {
  return (
    <div
      id="capa"
      className="relative h-[1200px] w-[1920px] overflow-hidden bg-tinta-950"
    >
      {/* ------------------------------------------------------------------ */}
      {/* Painel institucional                                                */}
      {/* ------------------------------------------------------------------ */}
      <aside className="absolute inset-y-0 left-0 w-[880px] overflow-hidden bg-gradient-to-b from-tinta-950 via-tinta-950 to-[#04121C]">
        <div
          className="pointer-events-none absolute -left-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-marca-500/12 blur-3xl"
          aria-hidden
        />
        <div
          className="aneis-prp pointer-events-none absolute -bottom-40 -right-56 h-[46rem] w-[46rem] opacity-40"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-marca-400/45 to-transparent"
          aria-hidden
        />

        <div className="relative flex h-full flex-col px-[84px] py-[70px]">
          {/* Marca */}
          <div className="flex items-center gap-4">
            <span className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white/[0.04] ring-1 ring-white/15">
              <span
                className="absolute inset-2 rounded-full border border-marca-300/30"
                aria-hidden
              />
              <span
                className="absolute inset-[15px] rounded-full border border-white/10"
                aria-hidden
              />
              <IconePRP className="relative h-10 w-8" invertido />
            </span>
            <div>
              <p className="font-display text-[34px] font-extrabold leading-none tracking-tight text-white">
                VM<span className="text-marca-400">clínica</span>
              </p>
              <p className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.3em] text-tinta-300">
                Ortopedia e Reabilitação
              </p>
            </div>
          </div>

          <div className="mt-8 h-px w-full bg-white/10" aria-hidden />

          {/* Título */}
          <div className="mt-11">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-marca-400" aria-hidden />
              <p className="text-[10px] font-bold uppercase tracking-[0.44em] text-marca-300">
                Terapia
              </p>
            </div>
            <h1 className="font-display mt-4 text-[64px] font-extrabold leading-[0.9] tracking-tight text-white">
              PROCEDIMENTO
            </h1>
            <p className="font-display mt-1 text-[168px] font-extrabold leading-[0.76] tracking-tight text-marca-400">
              PRP
            </p>
            <p className="mt-6 max-w-[620px] text-[19px] font-medium leading-relaxed text-porcelana-100/85">
              Plasma Rico em Plaquetas — Gestão de Atendimentos e Relatórios.
            </p>
          </div>

          {/* Destaques */}
          <ul className="mt-10 max-w-[600px] space-y-4">
            {destaques.map((item) => {
              const Icone = item.icone
              return (
                <li key={item.titulo} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-marca-400/25 bg-marca-400/10 text-marca-300">
                    <Icone className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold leading-tight text-porcelana-50">
                      {item.titulo}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-tinta-300">
                      {item.texto}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>

          {/* Exportação + campos */}
          <div className="mt-auto">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-tinta-400">
              Exportar relatório
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <span className="rounded-lg bg-marca-400 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-tinta-950">
                PDF
              </span>
              <span className="rounded-lg border border-white/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-porcelana-50">
                XLSX
              </span>
              <span className="rounded-lg border border-white/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-porcelana-50">
                CSV
              </span>
            </div>

            <p className="mt-9 max-w-[640px] text-[9px] font-semibold uppercase leading-[1.9] tracking-[0.16em] text-tinta-400">
              {campos.join(' · ')}
            </p>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------------ */}
      {/* Palco da fotografia                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="absolute inset-y-0 left-[880px] right-0 overflow-hidden bg-[#0A2230]">
        <div
          className="pointer-events-none absolute -right-40 -top-48 h-[40rem] w-[40rem] rounded-full bg-marca-400/12 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
          aria-hidden
        />

        {/* Fotografia dos tubos */}
        <div className="absolute left-[100px] top-[88px] w-[840px]">
          <div
            className="absolute -inset-3 rounded-[30px] border border-marca-300/25"
            aria-hidden
          />
          <div
            className="absolute inset-x-6 -bottom-4 h-10 rounded-full bg-black/40 blur-2xl"
            aria-hidden
          />

          <figure className="relative overflow-hidden rounded-[24px] border border-white/15 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.8)]">
            <img
              src="/capa-tubos.jpg"
              alt="Mãos enluvadas segurando tubos de PRP centrifugados, com plasma dourado separado do sangue"
              className="h-[620px] w-full object-cover"
              style={{ filter: 'saturate(1.06) contrast(1.03)' }}
            />

            {/* Etiqueta superior */}
            <figcaption className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-tinta-950/55 px-3.5 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-marca-300" aria-hidden />
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white">
                01 · Centrifugação
              </span>
            </figcaption>

            {/* Legenda inferior */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-tinta-950/90 via-tinta-950/45 to-transparent px-7 pb-6 pt-20">
              <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-marca-300">
                Plasma Rico em Plaquetas
              </p>
              <p className="font-display mt-1.5 text-[22px] font-extrabold leading-tight tracking-tight text-white">
                Separação do plasma após a centrifugação.
              </p>
            </div>
          </figure>
        </div>

        {/* Painel de contexto */}
        <div className="absolute left-[100px] top-[756px] w-[840px] overflow-hidden rounded-[24px] border border-white/12 bg-porcelana-50 px-9 py-8 shadow-[0_40px_90px_-45px_rgba(0,0,0,0.75)]">
          <div
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-marca-400 via-marca-500 to-tinta-900"
            aria-hidden
          />

          <div className="flex items-start justify-between gap-8">
            <div className="max-w-[460px]">
              <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-marca-700">
                Fluxo completo
              </p>
              <p className="font-display mt-2 text-[34px] font-extrabold leading-[1.04] tracking-tight text-tinta-950">
                Do atendimento ao relatório assinado.
              </p>
              <p className="mt-2.5 text-[12px] leading-relaxed text-tinta-500">
                Registre, filtre e exporte com rastreabilidade clínica — sem
                retrabalho e sem planilhas paralelas.
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2 pt-1">
              <span className="rounded-full border border-marca-300/70 bg-marca-50 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.18em] text-marca-800">
                A4 · PDF
              </span>
              <span className="rounded-full border border-porcelana-300 bg-white px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.18em] text-tinta-600">
                XLSX
              </span>
              <span className="rounded-full border border-porcelana-300 bg-white px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.18em] text-tinta-600">
                CSV
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-3 border-t border-porcelana-200 pt-5">
            {resumos.map((item) => {
              const Icone = item.icone
              return (
                <div key={item.rotulo} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-marca-50 text-marca-700 ring-1 ring-marca-200/70">
                    <Icone className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-[24px] font-extrabold leading-none tabular-nums text-tinta-950">
                      {item.valor}
                    </p>
                    <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-tinta-400">
                      {item.rotulo}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Assinatura discreta da capa */}
        <p className="absolute bottom-7 left-[100px] text-[8px] font-semibold uppercase tracking-[0.24em] text-tinta-400">
          PROCEDIMENTO PRP · VMclínica · 2026
        </p>
      </section>
    </div>
  )
}
