# Separação de estoque: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (ou subagent-driven-development).

**Objetivo:** listar solicitações pendentes e imprimir o relatório com os lotes do rascunho, só lendo o SAP.
**Arquitetura:** Next.js como o painel CQ; consultas no servidor; montagem da lista e do relatório em funções puras testadas.
**Tecnologia:** Next 15, React 18, TypeScript, Tailwind, `node --test` (Node 24), Docker.
**Desenho:** `docs/superpowers/specs/2026-12-24-separacao-estoque-design.md`

## Regras que valem em todas as tarefas
- API: `GET ?query=`, cabeçalho `x-api-key`, só no servidor, só `SELECT`. Consulta codificada com no máximo 1900 caracteres (2081 falhou).
- Todo valor do navegador passa por `/^\d{1,9}$/` (ou é `ME`/`MP`) antes do SQL.
- Depósitos: ME `01.12`, `01.13`; MP `01.14`, `01.15`, sempre pela linha da solicitação.
- Rascunho: `ObjType='67'`, `DocStatus='O'`, `CANCELED='N'`, `WddStatus<>'N'`; `W` aparece marcado. Nunca somar rascunhos.
- Na tela aparecem números de documento (`DocNum`); a URL usa os internos (`DocEntry`).

## Atenção nestes casos (cada um tem teste na tarefa indicada)
1. Rascunho efetivado entre a lista e a impressão: avisar, não imprimir sem lotes (tarefa 3).
2. Solicitação sem itens pendentes: mensagem, não relatório vazio (tarefa 3).
3. Duas OPs vinculadas: itens não duplicam (tarefa 3).
4. Quantidade `"10950,000000"` ou vazia: número correto ou em branco, nunca `NaN` (tarefa 2).
5. Falha em uma das consultas: erro, nunca relatório parcial (tarefa 4).

## Tarefa 1: base do projeto e acesso
**Arquivos:** `package.json`, `tsconfig.json`, `next.config.js`, `tailwind.config.ts`, `postcss.config.js`, `.gitignore`, `.dockerignore`, `.env.example`, `src/app/{layout.tsx,globals.css,api/auth/sso,api/healthz}`, `src/middleware.ts`, `src/lib/acoplamento{,.test}.ts`, `public/logo-sobral.png`
- [ ] `git init`; copiar do `../CQ - KPIs`, sem Tremor nem React Query. `.gitignore` inclui `.env` e os prints `image*.png`.
- [ ] Ajustar o teste copiado: produto `separacao-estoque`, cookie `sep_sessao`. Rodar `npm test` e ver falhar; ajustar o código; ver passar.
- [ ] `npm run build` sem erros. Commit.

## Tarefa 2: cliente HANA e consultas
**Arquivos:** `src/lib/{hana,consultas}.ts` e testes
**Produz:** `consultarHana(sql): Promise<Linha[]>`, `numeroHana(v): number|null`, `dataCurta(v): string`, `type Area='ME'|'MP'`, e `sqlSolicitacoes(area, schema)`, `sqlRascunhos(area, schema)`, `sqlItens(solicitacao, area, schema)`, `sqlLotes(solicitacao, rascunho, area, schema)`, todas devolvendo `string`.
Colunas (apelidos):
- solicitações: `SOLIC, SOLIC_NUM, DATA, OP, PRODUTO, LOTE_OP`
- rascunhos: `SOLIC, RASC, RASC_NUM, DATA, APROV`
- itens (inclui cabeçalho): `LINHA, ITEM, DESCR, DEPOSITO, QTD_OP, LOTE_CTRL, OBS, OP, PRODUTO, LOTE_OP, SOLIC_NUM`
- lotes (também devolve linha do rascunho sem lote): `LINHA, DEPOSITO, QTD_LINHA, LOTE, VENC, STATUS, QTD_LOTE, RASC_NUM, APROV`
- [ ] Testes primeiro:
  - `numeroHana('10950,000000') === 10950`; `numeroHana('') === null`
  - `dataCurta('30/06/2029 00:00:00') === '30/06/2029'`
  - cada consulta, com ids `999999999`, tem `encodeURIComponent(sql).length <= 1900`
  - `sqlItens('1; DROP', ...)` lança erro
- [ ] Ver falhar, implementar (base: `consulta-rascunho.sql` e `../CQ - KPIs/src/lib/hana.ts`), ver passar. Commit.

## Tarefa 3: montar lista e relatório
**Arquivos:** `src/lib/{lista,relatorio}.ts` e testes
**Produz:** `montarLista(solicitacoes, rascunhos): ItemLista[]` e `montarRelatorio(itens, lotes, rascunho: string|null): Relatorio | {aviso: 'sem-itens'|'rascunho-indisponivel'}`.
`ItemLista = {solic, solicNum, data, op, produto, loteOp, rascunho: {id, num, data, aguardando}|null, variosRascunhos}`.
`Relatorio = {cabecalho: {produto, loteOp, obs, rascunhoNum, aguardando}, grupos: {qtdOp, linhas: {item, descricao, deposito, lote, status, vencimento, qtd, semLote}[]}[]}`.
- [ ] Testes da lista: um rascunho dá uma linha; dois dão duas, com `variosRascunhos`; nenhum dá uma com `rascunho: null`; mais recentes primeiro; sem OP continua na lista.
- [ ] Testes do relatório:
  - item com dois lotes: duas linhas, cada uma com a sua quantidade
  - controlado por lote e sem lote, ou fora do rascunho: `semLote: true`
  - sem controle de lote: lote vazio, `semLote: false`; fora do rascunho: `qtd: null`
  - ordem por código e vencimento; soma diferente da solicitada não é ajustada
  - casos de atenção 1, 2 e 3
- [ ] Ver falhar, implementar, ver passar. Commit.

## Tarefa 4: telas
**Arquivos:** `src/lib/dados{,.test}.ts`, `src/app/page.tsx`, `src/app/error.tsx`, `src/app/relatorio/[solicitacao]/page.tsx`, `src/components/{Lista,Relatorio}.tsx`
**Produz:** `carregarLista(area, consultar?)` e `carregarRelatorio(solic, area, rascunho, consultar?)`.
- [ ] Teste: se a segunda consulta falhar, as duas funções rejeitam. Ver falhar, implementar, ver passar.
- [ ] Lista: abas ME/MP, busca por OP, lote ou produto, colunas do desenho, marcas "sem rascunho", "mais de um rascunho", "aguardando aprovação".
- [ ] Relatório (`?area=ME&rascunho=<id>`): cabeçalho, colunas e última coluna ("Quantidade separada" ou "Sub-lote") como em `image.png` e `image copy.png`, número do rascunho, "SEM LOTE" em negrito com borda, A4 retrato, `thead` repetido, data de hoje em `America/Fortaleza`, botão Imprimir.
- [ ] `error.tsx`: mensagem clara e "Tentar de novo". Commit.

## Tarefa 5: validar e empacotar
**Arquivos:** `Dockerfile`, `README.md`
- [ ] `.env` local com as variáveis `HANA_*` copiadas do CQ (não versionado).
- [ ] Conferir no navegador: solicitação 1690, ME, rascunho 3557 (nº 2646) mostra o item 854, lote 30461/001, quantidade 2.301,00.
- [ ] Conferir uma solicitação MP e uma sem rascunho; pré-visualizar a impressão em preto e branco.
- [ ] Dockerfile igual ao do CQ; README com variáveis, cadastro `separacao-estoque` no Gestão SBR e aviso de HTTP.
- [ ] `npm test` e `npm run build` passam. Commit.

## Ao começar
Copio este plano para `docs/superpowers/plans/2026-12-24-separacao-estoque.md`.
Recomendo que eu mesmo execute aqui, com um revisor no final: são poucas tarefas, dependentes entre si, e o sistema só lê dados.
Fica para depois: validar com a operação quando a produção voltar.
