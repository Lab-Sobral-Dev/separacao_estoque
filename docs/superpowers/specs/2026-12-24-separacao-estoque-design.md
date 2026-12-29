# Separação de estoque: versão web do relatório (consultar e imprimir)

## Intenção

Os relatórios do Crystal "AGN - Relatório de Separação - ME" e "- MP" só trazem os lotes
depois que a transferência foi feita no SAP. A operação quer o contrário: **separar primeiro e
transferir depois**. A página web mostra o relatório antes da transferência, usando os lotes
escolhidos no rascunho de transferência salvo no SAP.

Fluxo desejado: solicitação (OP) → rascunho com lotes → imprimir na web → separar e conferir no
papel → efetivar no SAP.

## Objetivos

- Listar as solicitações de transferência pendentes, separadas em Embalagem (ME) e Matéria-prima (MP).
- Imprimir o relatório com o mesmo conteúdo e desenho do Crystal atual.
- Deixar evidente o que está sem rascunho ou sem lote.

## Não objetivos

- Registrar separação ou conferência na tela (pode vir depois).
- Criar, alterar ou efetivar qualquer coisa no SAP.
- Reimprimir relatórios de transferências já feitas (o Crystal continua servindo).
- Banco de dados próprio.

## Seria um fracasso se

- Alguém separasse um lote errado porque a página misturou dois rascunhos ou somou quantidades.
- A página escondesse um item da solicitação por ele não estar no rascunho.

## Abordagens

| Abordagem | O que faz | Troca |
|---|---|---|
| **A. Consultar e imprimir** (escolhida) | Só leitura; assinaturas no papel | Menor custo, rotina não muda |
| B. Separar na tela | A + marcar itens, quantidade, quem separou e conferiu | Exige usuários, banco e backup |
| C. Efetivar pela tela | B + gerar a transferência no SAP | Exige gravar no SAP; a API é usada só para leitura |

Escolhida pelo solicitante: **A**, porque resolve o problema relatado sem mudar a rotina.

## Restrições

- Dados só pela API de leitura do HANA (`GET ?query=<SQL>`, cabeçalho `x-api-key`), usada somente no servidor.
- **A API recusa URLs longas** (HTTP 404): uma consulta de 2081 caracteres codificados falhou e
  uma de 1877 passou. Toda consulta precisa de folga abaixo disso (apelidos curtos ou dividir em duas).
- A API é só HTTP (chave e dados sem criptografia), como nos outros painéis.
- Não há parâmetros vinculados: todo valor vindo do navegador precisa ser validado como inteiro antes de entrar no SQL.
- Aberta pelo Gestão SBR num iframe, com o mesmo acoplamento do painel CQ (JWT de 60 s em
  `/api/auth/sso`, produto próprio `separacao-estoque`, sem segredo em produção responde 503).
- Mesma base técnica do painel CQ (`../CQ - KPIs`): Next.js, Docker, variáveis `HANA_API_URL`,
  `HANA_API_KEY`, `HANA_SCHEMA`, `DOCKING_SECRET`, `FRAME_ANCESTORS`, `COOKIE_SECURE`.

## Dados (verificado no HANA em 24/12/2026)

- Solicitação: `OWTQ`/`WTQ1`. OP: `WTQ21` (`RefObjType='202'`) → `OWOR`.
- Rascunho de transferência: `ODRF` (`ObjType='67'`, `DocStatus='O'`, `CANCELED='N'`) e `DRF1`
  (`BaseType=1250000001`, `BaseEntry`/`BaseLine` apontam a linha da solicitação).
- Lotes do rascunho: `DRF16` (`AbsEntry`=DocEntry do rascunho, `LineNum`, `ObjId='10000044'`,
  `ObjAbs` = `OBTN."AbsEntry"`, `Quantity`).
- Controle por lote: `OITM."ManBtchNum"`.
- Consulta de partida para ME, testada: `consulta-rascunho.sql` na raiz. Ela usa junção interna com o
  rascunho, portanto **não** traz itens fora dele; a página precisa trazê-los (regra abaixo).
  A versão MP não foi testada.
- Consultas originais do Crystal: arquivo `consultas`. Telas de referência: `image.png` (ME) e `image copy.png` (MP).
- Volume: 62 solicitações abertas com itens pendentes de ME e 31 de MP; quase todas antigas
  (1 de dezembro em cada área). Há rascunhos abertos esquecidos, inclusive de solicitações já fechadas.

## A lista

- Uma aba por área. Depósitos: ME `01.12`, `01.13`; MP `01.14`, `01.15`.
- Entra: solicitação aberta (`OWTQ."DocStatus"='O'`) com ao menos um item pendente
  (`WTQ1."LineStatus"='O'`) nos depósitos da área.
- Colunas: OP (número), produto, lote da OP, data da solicitação, rascunho (número e data), botão Imprimir.
- **Uma linha por rascunho.** Solicitação com dois rascunhos aparece duas vezes. Sem rascunho,
  aparece uma vez, marcada "sem rascunho".
- Mais recentes primeiro, com busca por OP, lote ou produto.
- Filtros: com ou sem rascunho e período da data da solicitação (padrão: tudo). 20 linhas por página.
  Filtros e página continuam ao voltar do relatório (guardados na aba do navegador, por área).
- A área de um item é definida pelo depósito de origem da **linha da solicitação**, para que um
  rascunho com depósito diferente nunca esconda um item. Um rascunho pertence à aba se preenche
  ao menos um item dela.
- Dois rascunhos da mesma solicitação são tratados como alternativas, nunca somados (no único caso
  encontrado, a solicitação 136, os dois cobriam os mesmos itens). A lista avisa que há mais de um.
- Aprovação (`ODRF."WddStatus"`), decisão de quem desenhou: rascunho rejeitado (`N`) não aparece;
  aguardando aprovação (`W`) aparece marcado. Hoje nenhum rascunho de solicitação aberta está nesses estados.
- Solicitação sem OP vinculada aparece, com OP e produto em branco (na consulta MP original ela era
  excluída; decisão nossa, para não esconder pendências).

## O relatório

- Cabeçalho: logo, título "Relatório de separação de estoque - ME/MP", data de hoje, produto, lote,
  "Separado por" e "Conferido por" com data e hora em branco, e OBS (comentário da solicitação).
- Colunas: código, descrição, depósito, lote Sobral, status, vencimento, quantidade do depósito e a
  última em branco: "Quantidade separada" (ME) ou "Sub-lote" (MP).
- Itens agrupados com "Quantidade da OP" (quantidade da linha da solicitação), ordenados por código e vencimento.
- **Todos os itens pendentes da solicitação na área aparecem.** O rascunho escolhido só preenche os lotes:
  - item no rascunho com lotes: uma linha por lote, com a quantidade do lote;
  - item controlado por lote sem lote (ou fora do rascunho): linha destacada "SEM LOTE", legível em impressão preto e branco;
  - item sem controle de lote: lote em branco, sem destaque;
  - item fora do rascunho: quantidade do depósito em branco.
- Se a soma dos lotes for diferente da quantidade solicitada, mostra o que está no rascunho, sem ajustar.
- O número do rascunho aparece no cabeçalho impresso (acréscimo ao desenho atual).
- O depósito mostrado é o do rascunho; fora do rascunho, o da solicitação.
- Impressão pelo navegador, A4 retrato, cabeçalho da tabela repetido em cada página.
- O status do lote (Liberado, Não acessível, Bloqueado) é o atual do SAP.

## Erros

API fora do ar ou resposta inválida: mensagem clara e botão de tentar de novo; nunca relatório parcial.

## Verificado após revisão (24/12/2026)

Nos rascunhos abertos não há linhas avulsas (sem ligação com a solicitação) ao lado de linhas
ligadas; nenhuma solicitação aberta tem mais de uma OP nem mais de um lote de OP.

## Entrega

Imagem Docker com instruções. O cadastro do produto `separacao-estoque` no Gestão SBR, o segredo e
a publicação no servidor ficam com o solicitante, como no painel CQ (decisão de quem desenhou).

## Fora desta versão, mas registrado

O rascunho não reserva o lote: outro documento pode consumi-lo antes da efetivação. Conferir o saldo
atual do lote fica para depois.

## Validação

A produção está parada, então não há rascunho recente. Desenvolver com rascunhos pendentes antigos
(ex.: rascunho 2646, OP 364) e validar com a operação quando houver um novo, comparando com o SAP.

## A critério de quem constrói

Estrutura do código, divisão das consultas, visual da lista (seguir o painel CQ), cache e testes.
