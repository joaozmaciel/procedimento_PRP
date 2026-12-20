# PROCEDIMENTO PRP

Sistema web para **registro de procedimentos de Plasma Rico em Plaquetas (PRP)** e **geração de relatórios consolidados** com exportação para CSV, XLSX e PDF/impressão.

> **Modo demonstração (apenas desenvolvimento):** sem credenciais do Supabase, o `npm run dev` usa dados fictícios salvos no `localStorage` do navegador. Em produção, a aplicação exige as variáveis do Supabase e bloqueia o login sem elas.

---

## Índice

- [O que já está pronto](#o-que-já-está-pronto)
- [Direção visual](#direção-visual)
- [Stack](#stack)
- [Como rodar](#como-rodar)
- [Configurar o Supabase](#configurar-o-supabase)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Rotas principais](#rotas-principais)
- [Modelo de dados](#modelo-de-dados)
- [Relatórios e exportação](#relatórios-e-exportação)
- [Segurança e LGPD](#segurança-e-lgpd)
- [Scripts](#scripts)
- [Testes](#testes)
- [Limitações e próximos passos](#limitações-e-próximos-passos)

---

## O que já está pronto

- Login com Supabase Auth (sessão fictícia apenas em desenvolvimento sem credenciais).
- Cadastro, edição, cancelamento com confirmação e restauração de procedimentos.
- Exclusão lógica (o histórico é preservado para auditoria).
- Listagem com busca por paciente e filtros por:
  - intervalo de datas;
  - local de atendimento;
  - médico;
  - assistente/equipe;
  - inclusão de registros cancelados.
- Relatório consolidado respeitando os filtros ativos:
  - total de procedimentos;
  - agrupamento por local, médico e assistente, com quantidade e percentual;
  - tabela detalhada.
- Exportação **CSV compatível com Excel** (UTF-8 com BOM, separador `;`, resumo agrupado e proteção contra fórmulas maliciosas).
- Exportação **XLSX real** (pacote Open XML com as abas `Relatório` e `Resumos`, gerado no navegador).
- **PDF / Imprimir** via layout de impressão dedicado, sem menus, filtros ou botões.
- Auditoria das exportações: formato, filtros, finalidade, quantidade e usuário.
- Validação de campos obrigatórios no formulário e no banco.
- RLS (Row Level Security) com papéis `admin` e `profissional`.
- Layout responsivo e acessível (labels, foco em modais, `aria-live` para avisos).

---

## Direção visual

Interface **editorial clínica moderna**: porcelana quente, tinta azul-petróleo e âmbar de plasma, com Manrope nos títulos e Inter nos dados. A identidade VMclínica e o universo do PRP aparecem no tubo centrifugado, nos anéis concêntricos e nos filetes dourados.

- [Capa institucional 1920×1200 com fotografia de tubos PRP](docs/capa-prp.png)
- [Justificativa de cor, tipografia, espaçamento e hierarquia](docs/DESIGN.md)
- [Mockup da listagem desktop](docs/mockup-procedimentos.png)
- [Mockup do login desktop](docs/mockup-login.png)
- [Mockup do relatório](docs/mockup-relatorios.png)
- [Prévia do layout de impressão](docs/mockup-relatorio-impressao.png)

---

## Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | React 19 + TypeScript + Vite |
| Estilo | Tailwind CSS v4 |
| Rotas | React Router v7 |
| Formulários | React Hook Form + Zod |
| Ícones | Lucide React |
| XLSX | `fflate` (ZIP) + gerador Open XML próprio |
| Tipografia | Manrope Variable (títulos) + Inter Variable (texto/dados) |
| Backend | Supabase (Auth + PostgreSQL + PostgREST) |
| Testes | Vitest |

A arquitetura é uma SPA React com um **adaptador de repositório**:

```text
Páginas/Componentes
        │
        ▼
RepositorioProcedimentos (interface)
        ├── repositorioSupabase  → produção
        └── repositorioDemo      → localStorage (demonstração)
```

Assim, as telas não dependem diretamente do Supabase; o modo demonstração fica restrito ao ambiente de desenvolvimento.

---

## Como rodar

Pré-requisitos: Node.js 20+ e npm.

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`.

Sem `.env`, o `npm run dev` inicia em modo demonstração local: qualquer e-mail válido com senha de 6+ caracteres entra e os dados ficam no `localStorage` do navegador. Para usar o Supabase, configure o `.env` conforme a seção abaixo.

---

## Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** e execute o conteúdo de:
   [`supabase/migrations/20261211090000_esquema_inicial.sql`](supabase/migrations/20261211090000_esquema_inicial.sql).
3. Copie `.env.example` para `.env` e preencha:

   ```env
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
   ```

   Use **somente** a chave `anon public`. Nunca exponha a `service_role` no frontend.

4. Reinicie o `npm run dev`.
5. Crie o primeiro usuário em **Authentication → Users → Add user** (ou habilite signup).
   - O primeiro usuário do projeto é promovido a `admin` automaticamente pela trigger.
   - Se já existirem usuários, promova um administrador no SQL Editor:

   ```sql
   update public.perfis
   set papel = 'admin'
   where id = (
     select id from auth.users where email = 'admin@suaclinica.com.br'
   );
   ```

   O SQL Editor roda como contexto administrativo; o trigger de proteção permite a alteração porque `auth.uid()` é nulo nesse contexto.

6. Se a confirmação de e-mail estiver habilitada no Supabase, confirme o usuário antes do primeiro login.
7. **Na Vercel**, adicione as mesmas variáveis em **Settings → Environment Variables** (Production e Preview) e faça um novo deploy. O Vite embute as variáveis no build, então alterá-las exige redeploy. Sem elas, o login em produção fica indisponível.

> **Dica:** em produção, mantenha a confirmação de e-mail ativada, defina política de senha forte e habilite MFA quando disponível.

---

## Estrutura de pastas

```text
prp/
├─ docs/
│  └─ ARQUITETURA.md                # decisões, fluxos, modelo de segurança
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ componentes/
│  │  ├─ layout/
│  │  │  ├─ Layout.tsx              # shell com sidebar, menu mobile e logout
│  │  │  └─ RotaProtegida.tsx       # guarda de autenticação
│  │  ├─ ui/                        # Botao, Campo, Modal, Marca, avisos visuais
│  │  ├─ FiltrosProcedimentos.tsx   # filtros compartilhados lista/relatório
│  │  ├─ ModalConfirmacao.tsx       # confirmação de cancelamento
│  │  ├─ ModalExportacao.tsx        # aviso LGPD + finalidade + confirmação
│  │  ├─ ResumoRelatorio.tsx        # cartões e agrupamentos
│  │  └─ TabelaProcedimentos.tsx    # tabela da listagem
│  ├─ contexto/
│  │  ├─ Autenticacao.tsx           # sessão Supabase/demo + perfil
│  │  └─ Avisos.tsx                 # toasts acessíveis
│  ├─ ganchos/
│  │  └─ useFiltrosProcedimento.ts  # filtros na URL + debounce da busca
│  ├─ lib/
│  │  ├─ dados/
│  │  │  ├─ repositorio.ts          # seleciona implementação
│  │  │  ├─ repositorio-supabase.ts # PostgREST + auditoria
│  │  │  ├─ repositorio-demo.ts     # localStorage
│  │  │  └─ semente-demo.ts         # dados fictícios
│  │  ├─ agrupamentos.ts            # contagens do relatório
│  │  ├─ erros.ts                   # mensagens seguras
│  │  ├─ exportacao.ts              # CSV / XLSX / impressão / anti-injection
│  │  ├─ xlsx.ts                    # pacote Open XML (fflate)
│  │  ├─ filtros.ts                 # URL, filtro local e descrições
│  │  ├─ formatadores.ts            # datas pt-BR, nomes de arquivo
│  │  ├─ permissoes.ts              # espelho da regra de RLS na UI
│  │  ├─ supabase.ts                # cliente + modo demo
│  │  ├─ tipos.ts                   # contrato do domínio
│  │  └─ validacao.ts               # schema Zod do formulário
│  ├─ paginas/
│  │  ├─ Login.tsx
│  │  ├─ Procedimentos.tsx          # listagem + filtros + paginação
│  │  ├─ ProcedimentoFormulario.tsx # criação/edição
│  │  ├─ Relatorios.tsx             # consolidado + exportação
│  │  └─ NaoEncontrada.tsx
│  ├─ App.tsx                       # rotas
│  ├─ estilos.css                   # Tailwind + layout de impressão
│  └─ main.tsx
├─ supabase/
│  └─ migrations/
│     └─ 20261211090000_esquema_inicial.sql
├─ .env.example
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

---

## Rotas principais

| Rota | Acesso | Descrição |
| --- | --- | --- |
| `/login` | Público | Autenticação. Redireciona ao destino original após login. |
| `/` | Protegido | Redireciona para `/procedimentos`. |
| `/procedimentos` | Protegido | Listagem, busca, filtros e paginação. |
| `/procedimentos/novo` | Protegido | Cadastro. |
| `/procedimentos/:id/editar` | Protegido | Edição (criador ou admin). |
| `/relatorios` | Protegido | Consolidado + exportação, com filtros na URL. |
| `*` | Protegido | Página 404 dentro do layout. |

Os filtros ficam na query string (`q`, `de`, `ate`, `local`, `medico`, `assistente`, `cancelados`, `pagina`), então a listagem e o relatório compartilham o mesmo estado e links são reproduzíveis.

---

## Modelo de dados

### `public.procedimentos_prp`

| Coluna | Tipo | Regras |
| --- | --- | --- |
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `data` | `date` | Obrigatória |
| `horario` | `time` | Obrigatório |
| `nome_paciente` | `text` | 2–160 caracteres |
| `local_atendimento` | `text` | 1–120 caracteres |
| `medico` | `text` | 1–120 caracteres |
| `assistente` | `text` | 1–120 caracteres |
| `anotacoes` | `text` | Até 2.000 caracteres |
| `status` | `enum` | `ativo` ou `cancelado` |
| `cancelado_em` | `timestamptz` | Coerente com `status` |
| `criado_por` | `uuid` | FK `auth.users`, default `auth.uid()` |
| `atualizado_por` | `uuid` | FK `auth.users`, default `auth.uid()` |
| `criado_em` | `timestamptz` | `now()` |
| `atualizado_em` | `timestamptz` | Atualizado por trigger |

Índices: data/horário, status+data, local, médico, assistente e GIN/trigram para busca por nome.

### `public.perfis`

`id` (FK 1:1 com `auth.users`), `nome`, `papel` (`admin`/`profissional`), timestamps. Criado automaticamente no signup. O primeiro usuário vira admin.

### `public.exportacoes_auditoria`

`id`, `usuario_id`, `usuario_email`, `formato` (`csv`/`xlsx`/`pdf`), `total_registros`, `filtros` (`jsonb`), `finalidade`, `criado_em`. Serve como trilha de auditoria das exportações.

### Funções e políticas

- `eh_admin()` — verifica o papel do usuário atual sem recursão de RLS.
- `opcoes_filtros()` — devolve locais/médicos/assistentes distintos (respeitando RLS).
- `definir_atualizacao_procedimento()` — preenche `atualizado_em`/`atualizado_por`.
- `proteger_papel_perfil()` — impede autopromoção a admin.
- RLS:
  - leitura de procedimentos: qualquer usuário autenticado;
  - criação: `criado_por = auth.uid()`;
  - edição/cancelamento: criador ou admin;
  - exclusão física: somente admin (a UI usa cancelamento lógico);
  - perfis: cada usuário lê/edita o próprio; admin gerencia;
  - auditoria: usuário lê a própria; admin lê todas; inserção só com o próprio `uid`.

O schema completo está na migration e os detalhes em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

---

## Relatórios e exportação

- **CSV para Excel**: `text/csv;charset=utf-8`, BOM UTF-8, separador `;`, campos entre aspas, metadados do relatório e três blocos de resumo.
- **Anti-CSV-injection**: valores que começam com `=`, `+`, `-`, `@` (inclusive após espaços) recebem apóstrofo.
- **XLSX real**: `src/lib/xlsx.ts` monta um pacote Open XML mínimo (ZIP via `fflate`) com duas abas: `Relatório` (metadados, tabela e resumos) e `Resumos` (percentuais por local, médico e assistente). Textos usam `inlineStr`, então valores iniciados por `=`, `+`, `-` ou `@` continuam como texto e não viram fórmulas.
- **PDF/Imprimir**: o botão abre `window.print()`. O CSS de impressão (`@page A4 portrait`) esconde `.nao-imprimir` e evita quebra de linhas da tabela, mantendo o cabeçalho institucional, os quatro cartões de resumo, a tabela de seis colunas e as assinaturas. A visão por agrupamento fica apenas na tela.
- **Auditoria antes do download**: o registro em `exportacoes_auditoria` é gravado antes de liberar o arquivo. Se a auditoria falhar, a exportação é bloqueada (fail-closed).
- **Confirmação LGPD**: o modal exige finalidade e aceite explícito antes de exportar.

---

## Segurança e LGPD

- Autenticação obrigatória para todas as rotas de dados.
- Autorização no banco via RLS; a ocultação de botões na UI é apenas conveniência.
- Chave `anon` no frontend; nenhuma chave administrativa no bundle.
- Exclusão lógica preserva o histórico e permite restauração.
- Exportações auditadas com usuário, filtros, finalidade e quantidade.
- Mensagens de erro amigáveis não expõem detalhes internos do Postgres.
- Sem logs de dados de pacientes no console; erros técnicos são registrados sem o conteúdo clínico.
- Avisos de dados sensíveis na listagem, formulário, relatório e modal de exportação.

**Recomendações para produção:**

1. Ativar confirmação de e-mail e política de senha forte no Supabase Auth.
2. Habilitar MFA para administradores.
3. Revisar periodicamente quem são os admins e remover acessos inativos.
4. Definir política de retenção e descarte de dados (LGPD).
5. Realizar backup e testar restauração.
6. Restringir o acesso ao projeto Supabase e às credenciais.
7. Para volumes maiores, gerar exportações no servidor (Edge Function) com URL assinada e expiração curta.
8. Avaliar mascaramento de nome do paciente em telas de menor privilégio e relatórios de auditoria.
9. Registrar também leituras/visualizações sensíveis, se exigido pelo compliance.
10. Realizar DPIA/avaliação de impacto e treinamento da equipe.

---

## Scripts

```bash
npm run dev        # servidor de desenvolvimento
npm run build      # typecheck + build de produção
npm run preview    # pré-visualiza o build
npm test           # testes unitários (Vitest)
npm run test:watch # testes em watch
```

---

## Testes

Os testes cobrem:

- filtros por busca sem acento, intervalo, local, médico e status;
- roundtrip de filtros pela URL e rejeição de datas adulteradas;
- agrupamentos e resumo do relatório;
- geração de CSV (BOM, separador, metadados, status, anti-injection);
- validação Zod (obrigatórios, data inexistente, horário, limite de anotações).

```bash
npm test
```

O fluxo completo (login → cadastro → edição → cancelamento → restauração → relatório → CSV → XLSX → layout de impressão → mobile) também foi validado em navegador headless durante o desenvolvimento.

---

## Limitações e próximos passos

- O relatório carrega todos os registros filtrados (lotes de 1.000, limite de 100.000). Para grandes volumes, migrar agregação/exportação para o servidor.
- PDF é gerado pelo diálogo de impressão do navegador, não por uma biblioteca de PDF.
- O XLSX usa um gerador Open XML próprio: cobre as duas abas do relatório, mas não fórmulas, gráficos ou formatação condicional.
- Não há tela administrativa de usuários; a promoção a admin é feita via SQL.
- Não há fluxo de “esqueci minha senha” na UI (pode ser adicionado com `resetPasswordForEmail`).
- O modo demonstração existe apenas em desenvolvimento e não é seguro para dados reais: usa `localStorage`.

Sugestões de evolução:

1. Dashboard com indicadores e série temporal.
2. Exportação assíncrona para grandes volumes.
3. MFA e gestão de usuários pela interface.
4. Retenção/anonimização automática.
5. Testes E2E no CI com Playwright.
6. Integração com prontuário/agenda da clínica.
