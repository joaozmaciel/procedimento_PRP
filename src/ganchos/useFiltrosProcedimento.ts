import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { FiltrosProcedimento } from '../lib/tipos'
import { filtrosDaUrl, filtrosParaUrl } from '../lib/filtros'

const ATRASO_BUSCA = 350

/**
 * Mantém os filtros na query string e aplica debounce na busca por paciente.
 * A listagem e o relatório compartilham o mesmo estado via URL.
 */
export function useFiltrosProcedimento() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filtros = useMemo(() => filtrosDaUrl(searchParams), [searchParams])
  const pagina = Math.min(
    10_000,
    Math.max(1, Number(searchParams.get('pagina') ?? '1') || 1),
  )

  const [busca, setBusca] = useState(filtros.busca)
  const filtrosRef = useRef(filtros)
  const buscaRef = useRef(busca)

  useEffect(() => {
    filtrosRef.current = filtros
  }, [filtros])

  useEffect(() => {
    buscaRef.current = busca
  }, [busca])

  // Sincroniza quando a URL muda por outro motivo (ex.: limpar filtros).
  useEffect(() => {
    if (filtros.busca !== buscaRef.current) setBusca(filtros.busca)
  }, [filtros.busca])

  useEffect(() => {
    if (busca === filtrosRef.current.busca) return

    const timer = window.setTimeout(() => {
      const proximos: FiltrosProcedimento = {
        ...filtrosRef.current,
        busca,
      }
      setSearchParams(filtrosParaUrl(proximos, 1), { replace: true })
    }, ATRASO_BUSCA)

    return () => window.clearTimeout(timer)
  }, [busca, setSearchParams])

  function atualizar(mudanca: Partial<FiltrosProcedimento>): void {
    const proximos = { ...filtrosRef.current, ...mudanca }
    setSearchParams(filtrosParaUrl(proximos, 1))
  }

  function limpar(): void {
    setBusca('')
    setSearchParams(new URLSearchParams())
  }

  function irParaPagina(novaPagina: number): void {
    setSearchParams(filtrosParaUrl(filtrosRef.current, Math.max(1, novaPagina)))
  }

  return {
    filtros,
    busca,
    definirBusca: setBusca,
    atualizar,
    limpar,
    pagina,
    irParaPagina,
  }
}
