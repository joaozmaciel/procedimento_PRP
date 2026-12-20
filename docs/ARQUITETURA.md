# Arquitetura — PROCEDIMENTO PRP

Documento de apoio para manutenção e evolução. O README cobre instalação e uso; aqui estão as decisões técnicas, fluxos e modelo de segurança.

---

## 1. Objetivo e princípios

O sistema registra procedimentos de PRP e gera relatórios consolidados para exportação. O domínio é pequeno, mas os dados são **sensíveis** (dados pessoais de pacientes). Por isso, o desenho prioriza:

1. **Simplicidade operacional** — uma SPA + Postgres gerenciado.
2. **Autorização no banco** — RLS como barreira principal, não apenas a UI.
3. **Rastreabilidade** — autoria, timestamps, cancelamento lógico e auditoria de exportações.
4. **Baixo acoplamento** — a interface conversa com uma interface de repositório, permitindo Supabase em produção e localStorage apenas no modo de desenvolvimento.
5. **Exportação consciente** — confirmação, finalidade e registro antes de liberar o arquivo.

---

## 2. Arquitetura geral

```mermaid
flowchart LR
  U[Profissional / Admin] --> B[Navegador\nReact + Vite]
  B -->|HTTPS + JWT| A[Supabase Auth]
  B -->|PostgREST + JWT| P[(PostgreSQL)]
  P --> RLS[Row Level Security]
  P --> T1[(perfis)]
  P --> T2[(procedimentos_prp)]
  P --> T3[(exportacoes_auditoria)]
  B -. modo demo (dev) .-> L[(localStorage)]
```

- **SPA React**: renderiza telas, valida formulários e monta exportações.
- **Supabase Auth**: e-mail/senha, sessão JWT e refresh.
- **PostgreSQL/PostgREST**: persistência e API REST gerada.
- **RLS**: toda consulta/escrita passa pelas políticas do banco.
- **Adaptador de repositório**: troca Supabase ↔ localStorage (somente desenvolvimento) sem alterar as páginas.

### 2.1 Por que não um backend próprio?

Para o escopo atual, Supabase elimina a necessidade de manter API, autenticação e infraestrutura. O custo é depender do PostgREST e do modelo de RLS; ambos são adequados para CRUD e agregações moderadas. Para exportações muito grandes ou regras de negócio mais complexas, a evolução é uma Edge Function/RPC no servidor.

---

## 3. Camadas e responsabilidades

| Camada | Arquivos | Responsabilidade |
| --- | --- | --- |
| Apresentação | `src/paginas/*`, `src/componentes/*` | Telas, interação, estados de carregamento/erro, acessibilidade. |
| Estado de sessão | `src/contexto/Autenticacao.tsx` | Login/logout, restauração de sessão, perfil e papel. |
| Estado de filtros | `src/ganchos/useFiltrosProcedimento.ts` | Query string ↔ filtros, debounce da busca, paginação. |
| Domínio | `src/lib/tipos.ts`, `validacao.ts`, `filtros.ts`, `agrupamentos.ts` | Contratos, regras de validação, filtro local e agregações. |
| Dados | `src/lib/dados/*` | Implementações do repositório (Supabase e demo). |
| Exportação | `src/lib/exportacao.ts`, `src/lib/xlsx.ts` | CSV, XLSX (Open XML + fflate), anti-injection e impressão. |
| Banco | `supabase/migrations/*.sql` | Schema, índices, triggers, funções, RLS, grants. |

### 3.1 Contrato do repositório

`RepositorioProcedimentos` expõe:

```ts
listar(filtros, pagina, porPagina)
listarTodos(filtros)
obter(id)
criar(dados, usuarioId)
atualizar(id, dados, usuarioId)
cancelar(id, usuarioId)
restaurar(id, usuarioId)
opcoes()
registrarExportacao(registro, usuarioId)
```

As páginas nunca importam `@supabase/supabase-js` diretamente. Isso facilita testes, mock e eventual troca de backend.

---

## 4. Rotas e navegação

```text
/login
  └─ (autenticado) → destino original ou /procedimentos
/
/procedimentos            listagem + filtros + paginação
/procedimentos/novo       cadastro
/procedimentos/:id/editar edição (com estado de retorno e filtros)
/relatorios               consolidado + exportação
*                         404 dentro do layout
```

- `RotaProtegida` aguarda a sessão e redireciona ao login preservando `pathname + search`.
- O formulário recebe `state.retorno` para voltar à listagem com os filtros intactos.
- O relatório recebe os mesmos parâmetros de query string da listagem.
- O estado dos filtros é a URL — não há store global para isso.

### 4.1 Filtros

Parâmetros: `q`, `de`, `ate`, `local`, `medico`, `assistente`, `cancelados`, `pagina`.

- Busca tem debounce de 350 ms.
- Datas inválidas vindas da URL são descartadas antes de chegar ao Postgres.
- Página é limitada a 10.000 para evitar consultas abusivas.
- A listagem filtra por status `ativo`, salvo quando `cancelados=1`.
- O relatório compartilha o componente de filtros e carrega todos os registros filtrados.

---

## 5. Fluxos principais

### 5.1 Listagem

```text
URL → useFiltrosProcedimento → filtros
filtros + página → repositorio.listar()
                  ├─ Supabase: ILIKE, GTE/LTE, EQ, ORDER BY, RANGE
                  └─ Demo: filter + sort + slice
→ tabela, paginação, estados vazio/erro
```

### 5.2 Cadastro / edição

```text
React Hook Form + Zod
→ validação no cliente (mensagens por campo)
→ repositorio.criar/atualizar
→ constraints + RLS + trigger de updated_at no Postgres
→ toast + retorno à listagem
```

Regras espelhadas no banco:

- obrigatoriedade dos campos;
- tamanhos máximos;
- coerência entre `status` e `cancelado_em`;
- autoria (`criado_por`/`atualizado_por`).

### 5.3 Cancelamento / restauração

- A UI chama `repositorio.cancelar`, que faz `UPDATE status='cancelado', cancelado_em=now()`.
- O registro **não é apagado**.
- Ao restaurar, `status='ativo'` e `cancelado_em=null`.
- A RLS permite atualização ao criador ou admin.
- Exclusão física (`DELETE`) existe apenas para admin e não é exposta na interface.

### 5.4 Relatório e exportação

```text
filtros → repositorio.listarTodos() (lotes de 1.000)
→ resumo (total, locais, médicos, assistentes)
→ agrupamentos na tela
→ modal de exportação
   → valida finalidade + aceite
   → INSERT em exportacoes_auditoria
   → se auditoria ok:
        CSV: Blob + download
        XLSX: pacote Open XML (ZIP) + download
        PDF: window.print() com CSS de impressão
   → se auditoria falhar: exportação bloqueada
```

O **fail-closed** da auditoria é intencional: exportar dados sensíveis sem trilha é pior do que negar a operação e pedir nova tentativa.

---

## 6. Modelo de dados

```mermaid
erDiagram
  auth_users ||--|| perfis : "1:1"
  auth_users ||--o{ procedimentos_prp : "cria/atualiza"
  auth_users ||--o{ exportacoes_auditoria : "exporta"
  perfis {
    uuid id PK
    text nome
    papel_usuario papel
    timestamptz criado_em
    timestamptz atualizado_em
  }
  procedimentos_prp {
    uuid id PK
    date data
    time horario
    text nome_paciente
    text local_atendimento
    text medico
    text assistente
    text anotacoes
    status_procedimento status
    timestamptz cancelado_em
    uuid criado_por FK
    uuid atualizado_por FK
    timestamptz criado_em
    timestamptz atualizado_em
  }
  exportacoes_auditoria {
    bigint id PK
    uuid usuario_id FK
    text usuario_email
    text formato
    int total_registros
    jsonb filtros
    text finalidade
    timestamptz criado_em
  }
```

> `auth.users` é gerenciada pelo Supabase Auth. `public.perfis` complementa com nome e papel.

### 6.1 Índices

| Índice | Uso |
| --- | --- |
| `(data desc, horario desc)` | ordenação padrão da listagem/relatório |
| `(status, data desc)` | filtro de ativos/cancelados + período |
| `local_atendimento`, `medico`, `assistente` | filtros de igualdade |
| GIN `nome_paciente gin_trgm_ops` | busca `ILIKE '%texto%'` com acentos |

### 6.2 Triggers e funções

| Objeto | Função |
| --- | --- |
| `criar_perfil_para_novo_usuario` | cria `perfis` após signup; primeiro usuário = admin |
| `definir_atualizacao_procedimento` | atualiza `atualizado_em` e `atualizado_por` |
| `definir_atualizacao_perfil` | atualiza `atualizado_em` do perfil |
| `proteger_papel_perfil` | impede autopromoção fora de contexto administrativo |
| `eh_admin()` | helper `SECURITY DEFINER` para políticas |
| `opcoes_filtros()` | listas distintas para os selects, respeitando RLS |

---

## 7. Modelo de segurança

### 7.1 Papéis

| Papel | Leitura | Criar | Editar/cancelar | Excluir fisicamente | Auditoria |
| --- | --- | --- | --- | --- | --- |
| `profissional` | todos | próprio | próprios | não | própria |
| `admin` | todos | próprio | todos | sim | todas |

A checagem de interface (`podeGerenciar`) espelha a RLS, mas **não substitui** o banco.

### 7.2 Políticas RLS

- `procedimentos_prp`:
  - `SELECT`: autenticado;
  - `INSERT`: `criado_por = auth.uid()`;
  - `UPDATE`: `criado_por = auth.uid() OR eh_admin()`;
  - `DELETE`: `eh_admin()`.
- `perfis`:
  - `SELECT`: próprio ou admin;
  - `UPDATE`: próprio ou admin (papel protegido por trigger).
- `exportacoes_auditoria`:
  - `SELECT`: próprio ou admin;
  - `INSERT`: próprio usuário, e-mail vindo do JWT;
  - sem `UPDATE`/`DELETE`.

### 7.3 Decisões de proteção

1. **Chave anon apenas no cliente** — a service role nunca é exposta.
2. **Soft delete** — evita perda de histórico e mantém possibilidade de restauração.
3. **Auditoria de exportação** — usuário, e-mail, filtros, finalidade, total, formato e timestamp.
4. **CSV injection** — prefixo `'` em campos que parecem fórmula, inclusive com espaços à esquerda.
5. **Fail-closed** — exportação só ocorre após registrar auditoria.
6. **Mensagens genéricas** — erros internos não são exibidos ao usuário.
7. **Sem dados de paciente em logs** — `console.error` recebe apenas objetos de erro técnico.
8. **URL como estado** — evita persistir filtros com dados de paciente em localStorage.
9. **Confirmação explícita** — cancelamento e exportação exigem ação consciente.

### 7.4 O que ainda precisa de atenção em produção

- Confirmar e-mail, política de senha e MFA.
- Revisão periódica de admins e acessos.
- Política de retenção/descarte e backup testado.
- DPIA e base legal para tratamento.
- Limitação de tentativas de login/abuso (rate limiting no Auth).
- Exportação server-side para grandes volumes e URLs assinadas com expiração.
- Mascaramento de dados em contextos de menor privilégio.
- Auditoria de leituras, se exigida pelo compliance.

---

## 8. Exportação e impressão

### 8.1 CSV

- Codificação UTF-8 com BOM (`\uFEFF`) para Excel pt-BR.
- Separador `;`.
- Campos entre aspas, com escape de aspas internas.
- Cabeçalho com período, filtros, gerado em/por e total.
- Tabela detalhada.
- Três resumos (local, médico, assistente).
- Proteção contra fórmulas maliciosas.

### 8.2 XLSX

O arquivo é montado no cliente, sem SheetJS nem Office:

- `fflate` compacta um pacote Open XML mínimo (content types, relações, workbook, estilos e duas worksheets);
- aba **Relatório**: título institucional, metadados, tabela detalhada e três resumos;
- aba **Resumos**: contagens e percentuais por local, médico e assistente;
- todo texto usa `inlineStr`; valores iniciados por `=`, `+`, `-` ou `@` permanecem texto (sem fórmula);
- estilos próprios (tinta, âmbar e porcelana), larguras de coluna, mesclagens e impressão A4 paisagem;
- compatível com Excel, LibreOffice e Google Sheets.

### 8.3 PDF

Não há biblioteca de PDF: o navegador é o gerador. O CSS em `src/estilos.css`:

- define `@page { size: A4 portrait; margin: 10mm 11mm 12mm; }`;
- esconde `.nao-imprimir` (sidebar, cabeçalho da página, filtros, botões, avisos de tela e a análise por agrupamento);
- mantém o cabeçalho institucional, a faixa de metadados, os quatro cartões de resumo, a tabela de seis colunas e o bloco de assinaturas;
- preserva o fundo azul-petróleo do cabeçalho da tabela e as linhas alternadas em azul-claro;
- reduz tipografia e espaçamento da tabela para caber no A4 retrato;
- repete o `thead` em novas páginas;
- evita quebra dentro de linhas e do bloco de assinaturas.

A visão por agrupamento (local, médico e assistente) permanece apenas na tela, abaixo do documento, para não competir com o layout executivo do PDF.

---

## 9. Testes

| Arquivo | Cobertura |
| --- | --- |
| `src/lib/filtros.test.ts` | busca sem acento, intervalo, local/médico, cancelados, URL, data inválida |
| `src/lib/agrupamentos.test.ts` | contagem, ordenação e resumo |
| `src/lib/exportacao.test.ts` | BOM, separador, metadados, status, anti-injection |
| `src/lib/xlsx.test.ts` | estrutura do ZIP, abas, cabeçalhos, texto em `inlineStr` (sem fórmulas) |
| `src/lib/validacao.test.ts` | obrigatórios, data inexistente, horário, limite de anotações |

Para testar a interface manualmente:

1. `npm run dev`;
2. login demo;
3. cadastre → edite → cancele (confirme) → inclua cancelados → restaure;
4. abra o relatório com filtros;
5. exporte CSV e confira no Excel;
6. exporte XLSX e confira as abas `Relatório` e `Resumos`;
7. use PDF/Imprimir → “Salvar como PDF”;
8. reduza a janela para testar menu e tabela no mobile.

---

## 10. Runbook operacional

### Promover admin

```sql
update public.perfis
set papel = 'admin'
where id = (select id from auth.users where email = 'admin@clinica.com');
```

### Auditar exportações recentes

```sql
select
  e.criado_em,
  e.usuario_email,
  e.formato,
  e.total_registros,
  e.finalidade,
  e.filtros
from public.exportacoes_auditoria e
order by e.criado_em desc
limit 50;
```

### Conferir RLS

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public';

select schemaname, tablename, policyname, cmd
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
```

### Verificar políticas como usuário

Em produção, faça testes com dois usuários reais (um admin e um profissional) e confirme:

- profissional não edita registro de outro;
- profissional não consegue `DELETE`;
- profissional não consegue se promover;
- admin edita qualquer registro;
- exportação gera linha em `exportacoes_auditoria`.

---

## 11. Limitações e trade-offs

| Decisão | Trade-off |
| --- | --- |
| Relatório carrega todos os filtrados | Simples e exportável; não escala para dezenas de milhares. |
| CSV gerado no cliente | Sem custo de servidor; arquivo fica no dispositivo. |
| PDF via impressão | Zero dependências; layout depende do navegador. |
| Demo com localStorage (somente dev) | Ótimo para avaliação local; não é seguro para dados reais e não roda em produção. |
| Admin por SQL | Simples; uma tela administrativa seria melhor para operação. |
| Exclusão lógica | Preserva auditoria; exige filtrar status nas consultas. |

---

## 12. Próximos passos sugeridos

1. Exportação assíncrona e armazenamento privado com URL assinada.
2. Tela de gestão de usuários e papéis.
3. MFA para admins e política de senha.
4. Dashboard com indicadores e série temporal.
5. Testes E2E em CI (Playwright) e testes de RLS automatizados.
6. Retenção/anonimização programada.
7. Integração com agenda/prontuário.
