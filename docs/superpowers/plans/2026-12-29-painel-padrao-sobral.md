# Painel no padrão MRP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar ao painel de separação o visual do MRP Suprimentos.

**Architecture:** Os tokens do MRP entram no Tailwind; `Lista.tsx` passa a ter menu lateral, cabeçalho, filtros e tabela em cartão. A lógica de filtro e paginação não muda.

**Tech Stack:** Next 15 (app router), React 18, Tailwind 3, `next/font/google`, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-29-painel-padrao-sobral-design.md`

## Global Constraints
- O relatório impresso (`Relatorio.tsx`) não muda: nada de fonte ou cor nova no `body`.
- Sem dependências novas.
- Fonte Ubuntu 400, 500, 700.
- Commit só quando o solicitante pedir.

## Review Focus
- Tela estreita (iframe do Gestão SBR): menu no topo, só a tabela rola na horizontal.
- Produto com nome longo ou linha com três marcas: botão Imprimir continua visível e sem quebrar.
- Muitas páginas: a paginação quebra linha em vez de estourar o cartão.
- Lista vazia: mensagem, "0–0 de 0" e "0 solicitações".
- Solicitação com dois rascunhos: conta uma vez no subtítulo (teste na Tarefa 1).

---

### Task 1: Tokens, fonte e subtítulo

**Files:**
- Modify: `tailwind.config.ts`, `src/app/layout.tsx`, `src/lib/filtros.ts`
- Test: `src/lib/filtros.test.ts`

**Interfaces:**
- Produces: `subtitulo(area: string, itens: ItemLista[]): string`; classes `font-painel`, `bg-fundo`, `bg-degrade`, `rounded-cartao` (12px), `rounded-tabela` (10px), `rounded-nav` (8px).

- [ ] **Step 1: Teste que falha** (usa o `item` já existente no arquivo)

```ts
test('subtítulo conta solicitações, não linhas', () => {
  assert.equal(subtitulo('Embalagem', [item('1', '30/01/2026'), item('1', '30/01/2026'), item('2', '30/01/2026')]), 'Embalagem · 2 solicitações');
  assert.equal(subtitulo('Matéria-prima', [item('1', '30/01/2026')]), 'Matéria-prima · 1 solicitação');
  assert.equal(subtitulo('Embalagem', []), 'Embalagem · 0 solicitações');
});
```

- [ ] **Step 2:** `npm test` → falha, `subtitulo` não existe.
- [ ] **Step 3:** Implementar `subtitulo` em `filtros.ts`, contando `solic` distintos.
- [ ] **Step 4:** `npm test` → tudo passa.
- [ ] **Step 5:** Em `tailwind.config.ts`: `marca` = `#fb6602`, `dark` `#d94e00`, `50` `#fff1e8`; `ink` `#272727`, `light` `#6e6e6e`; `linha` `#e3e3e3`; `fundo` `#f4f4f4`; `backgroundImage.degrade` = `linear-gradient(135deg, #fb6602, #d94e00)`; `fontFamily.painel` = `var(--fonte-ubuntu), system-ui, sans-serif`; os três raios.
- [ ] **Step 6:** Em `layout.tsx`, carregar `Ubuntu` de `next/font/google` com `variable: '--fonte-ubuntu'` e pôr a classe da variável no `<html>`.

### Task 2: Tela do painel e de erro

**Files:**
- Modify: `src/components/Lista.tsx`, `src/app/error.tsx`

**Interfaces:**
- Consumes: classes e `subtitulo` da Tarefa 1. As props de `Lista` não mudam.

- [ ] **Step 1: Estrutura** — `div.font-painel` com `flex flex-col md:flex-row min-h-screen bg-fundo`; `main` com `min-w-0 flex-1`.
- [ ] **Step 2: Menu** — `md:w-[220px]`, branco, borda à direita (embaixo no estreito), padding 16px. Quadrado "S" 34px em `bg-degrade`, "Lab. Sobral" (14px bold), "Separação de estoque" (12px). Links Embalagem e Matéria-prima (`/?area=ME|MP`), 14px, `rounded-nav`; o ativo com `aria-current="page"`, `bg-marca-50 text-marca-dark font-medium`.
- [ ] **Step 3: Cabeçalho** — branco, `h-[72px]`, borda embaixo; `h1` "Separação de estoque" 19px bold; abaixo, 12px, `subtitulo(nomeDaArea, filtrados)`, onde `filtrados` é o resultado de `filtrar` antes de `paginar`. Sem o logo.
- [ ] **Step 4: Filtros** — três botões pílula 13px com `aria-pressed` (Todos, Com rascunho, Sem rascunho; ativo: borda e texto `marca-dark`, fundo `marca-50`), datas, Limpar, busca `type="search"` à direita com `aria-label`.
- [ ] **Step 5: Tabela** — cartão branco com borda, `rounded-tabela`, `overflow-x-auto`; cabeçalho 12px medium `ink-light`; células 13px, `px-3 py-2.5`, borda em cima; marcas em `rounded-full`; Imprimir `bg-degrade text-white rounded-nav font-bold whitespace-nowrap hover:brightness-105`. Rodapé com contagem e páginas; página ativa em `bg-degrade`.
- [ ] **Step 6: Erro** — `error.tsx` com `font-painel`, `bg-fundo`, cartão `rounded-cartao` e o mesmo botão.
- [ ] **Step 7:** `npm test` e `npm run build` → passam.
- [ ] **Step 8: Conferência visual** — criar a página temporária `src/app/api/auth/previa/page.tsx` (caminho público no middleware) que renderiza `Lista` com dados inventados (25 itens, um nome longo, dois rascunhos) e `Relatorio` idem; `npm run dev`; capturar em 1366px e 390px e emular impressão do relatório. Sem consultar o SAP. Apagar a página e encerrar o servidor.
