/** Extrai uma mensagem segura para exibir ao usuário. */
export function mensagemDeErro(
  erro: unknown,
  padrao = 'Não foi possível concluir a operação. Tente novamente.',
): string {
  if (erro instanceof Error && erro.message.trim()) return erro.message
  return padrao
}
