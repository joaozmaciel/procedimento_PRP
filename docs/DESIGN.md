# Direção de arte — PROCEDIMENTO PRP

## Conceito

**Editorial clínico moderno.** A interface combina a sobriedade de um consultório
com a precisão de um material laboratorial: base em porcelana quente, tinta
azul-petróleo para autoridade e âmbar de plasma como assinatura. O dourado não é
usado como fundo de leitura, e sim para hierarquia, foco e microinterações.

A referência da marca — wordmark grande, plasma dourado e tubo de coleta — foi
traduzida em quatro elementos recorrentes:

1. **Símbolo do tubo centrifugado** (`IconePRP`) como ícone principal da
   VMclínica, com plasma âmbar, interface leucocitária e hemácias.
2. **Anéis concêntricos** no login e no menu lateral, remetendo à centrífuga.
3. **Ilustração do vial** com plasma, interface leucocitária e hemácias.
4. **Filete dourado** no topo de cartões e do documento exportável.

## Paleta

| Token | Hex | Uso |
| --- | --- | --- |
| Porcelana 50 | `#FBF9F5` | Fundo geral, respiro e cartões claros |
| Porcelana 100/200 | `#F5F0E8` / `#EBE3D7` | Bordas, separadores e estados hover |
| Tinta 950/900 | `#061520` / `#0B1D2A` | Sidebar, texto principal e botão primário |
| Tinta 500/400 | `#4D6D7F` / `#6B8B9C` | Texto secundário e metadados |
| Âmbar 400/500 | `#CFA050` / `#C08A35` | Marca, destaques, foco e ações de ouro |
| Âmbar 50/100 | `#FBF7ED` / `#F5EBD4` | Fundos de aviso e badges |
| Vinho 700 | `#7A2E3B` | Cancelamento, exclusão e erros |
| Esmeralda 500 | `#10B981` | Status ativo (semântico, não decorativo) |

O contraste texto/fundo foi mantido alto: tinta 950 sobre porcelana 50 e branco
sobre tinta 900. O âmbar é reservado a elementos grandes ou a texto sobre fundo
claro, evitando uso em parágrafos longos.

## Tipografia

- **Manrope Variable** — títulos, números de indicadores e wordmark. Geométrica,
  com terminações abertas e boa presença em caixa alta.
- **Inter Variable** — corpo, formulários, tabelas e metadados. Desenhada para
  interfaces, com algarismos tabulares para datas, horários e totais.

Escala principal:

| Elemento | Tamanho / peso |
| --- | --- |
| Título da página | 30–38 px / 800 |
| Título de seção | 14 px / 800 |
| Corpo e tabela | 12–14 px / 400–600 |
| Rótulos e metadados | 9–11 px / 600–700, caixa alta com tracking |

## Espaçamento e superfícies

- Grid base de 4 px; blocos maiores em múltiplos de 8 px.
- Cartões com raio de 24 px, borda de 1 px em porcelana 200 e sombra curta
  (`0 1px 2px`) para leitura calma, sem “flutuação” excessiva.
- Áreas de dados usam raio menor (8–12 px) para preservar densidade.
- Cabeçalho, filtros e documento formam uma sequência vertical clara:
  contexto → refinamento → indicadores → registros.

## Hierarquia da listagem

A tela de procedimentos usa a mesma linguagem editorial do relatório:

1. **Cabeçalho institucional** — marca VMclínica, produto PROCEDIMENTO PRP e
   contexto da tela.
2. **Documento** — cartão branco com faixa superior em tinta, marca VMclínica
   com o tubo centrifugado, título **Controle de Procedimentos - PRP**, faixa
   de metadados (período, atualização, filtro e página) e status do recorte
   (somente ativos ou inclui cancelados).
3. **Indicadores** — quatro cartões no padrão do relatório: dois em plasma
   (total filtrado e registros da página) e dois em azul clínico (locais e
   equipe).
4. **Filtros** — painel único acima do documento, com busca ampla, datas, local,
   médico, assistente e opção de incluir cancelados.
5. **Tabela** — sete colunas: Data / Hora, Paciente, Local de Atendimento,
   Médico, Assistente, Anotações e Ações. O status é comunicado dentro da célula
   do paciente.
6. **Rodapé operacional** — paginação, totais exibidos e nota de auditoria/LGPD.

As anotações usam limite de duas linhas; o texto completo permanece disponível
no `title` e no relatório.

## Relatórios e impressão

- O documento segue o padrão do relatório institucional: faixa superior em tinta,
  marca VMclínica com o tubo centrifugado, título
  **Relatório de Procedimentos - PRP**, faixa de metadados (período, emissão,
  filtro e página), quatro cartões de resumo, tabela de seis colunas, assinaturas
  e nota de controle clínico.
- Os cartões usam dois tons: plasma (total e locais) e azul clínico (médicos e
  assistentes). O cabeçalho da tabela é azul-petróleo com texto branco e as
  linhas alternam branco e azul muito claro.
- Na impressão, menus, filtros, botões e a análise por agrupamento desaparecem.
  O layout é **A4 retrato**, com a tabela repetindo o cabeçalho entre páginas e
  evitando quebra de linhas e do bloco de assinaturas.
- A visão por agrupamento continua disponível na tela, abaixo do documento.

## Estados e acessibilidade

- Foco visível em âmbar, com anel de 2 px e offset.
- Estados de erro em vinho; sucesso em esmeralda; informação em âmbar.
- Componentes desabilitados reduzem opacidade e removem cursor de ação.
- Tabela com `caption`, cabeçalhos `scope="col"`, rótulos associados e região
  `aria-live` para avisos.
- Modais com foco preso, `Esc` para fechar e retorno de foco ao elemento de
  origem.

## Arquivos de referência

- `docs/capa-prp.png` — capa institucional 1920×1200 com fotografia de tubos de
  PRP centrifugados, gerada pela rota `/capa`.
- `docs/mockup-procedimentos.png` — listagem desktop.
- `docs/mockup-login.png` — acesso desktop.
- `docs/mockup-relatorios.png` — relatório consolidado.
- `docs/mockup-relatorio-impressao.png` — prévia do layout de impressão.
- `docs/relatorio-exemplo.pdf` — PDF A4 retrato gerado pelo fluxo real.
- `docs/mockup-mobile-procedimentos.png` — listagem em 390 px.
- `docs/mockup-mobile-login.png` — acesso em 390 px.
