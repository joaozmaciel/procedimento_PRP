import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EstadoVazio } from '../componentes/ui/Carregando'
import { classesBotao } from '../componentes/ui/Botao'

export function PaginaNaoEncontrada() {
  return (
    <div className="rounded-2xl border border-porcelana-200 bg-white shadow-sm">
      <EstadoVazio
        icone={<Compass className="h-6 w-6" aria-hidden />}
        titulo="Página não encontrada"
        descricao="O endereço acessado não existe ou foi movido. Volte para a listagem de procedimentos."
      >
        <Link to="/procedimentos" className={classesBotao('primario')}>
          Ir para procedimentos
        </Link>
      </EstadoVazio>
    </div>
  )
}
