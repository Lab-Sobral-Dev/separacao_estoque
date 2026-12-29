# Painel no padrão visual do MRP Suprimentos

## Intenção
O painel de separação deve ter a mesma cara dos outros sistemas do Sobral. O padrão escolhido é o
do MRP Suprimentos (`MRP-SUP/web`: `tokens.css`, `Sidebar`, `Header`, `FilterBar`).

## Fora do escopo
Dados, consultas, regras de filtro e paginação, relatório impresso e autenticação.

## Caminhos considerados
- **Tokens do MRP no Tailwind deste projeto (escolhido):** mantém a base atual.
- Copiar os componentes do MRP: descartado, pois usam estilos em linha e `react-router`.
- O padrão dos painéis SBR Indicadores/CQ foi oferecido e o solicitante preferiu o do MRP.

## Desenho
- **Fonte:** Ubuntu (400, 500, 700), servida pelo próprio app (`next/font/google`).
- **Cores:** fundo `#f4f4f4`, cartão `#ffffff`, borda `#e3e3e3`, texto `#272727` e `#6e6e6e`,
  laranja em degradê `#fb6602` → `#d94e00`, texto de marca `#d94e00`, fundo de marca `#fff1e8`.
- **Cantos:** cartão 12 px, tabela 10 px, menu e campos 8 px, pílulas arredondadas.
- **Menu lateral** (220 px, branco): quadrado "S" em degradê, "Lab. Sobral", "Separação de estoque";
  itens Embalagem e Matéria-prima, o ativo com fundo de marca. Substitui as abas e o logo.
  Em tela estreita (abaixo de 768 px) vai para o topo.
- **Cabeçalho** (72 px, branco): título "Separação de estoque" e subtítulo com a área e o total
  de solicitações do filtro atual.
- **Filtros:** rascunho em três pílulas (Todos, Com rascunho, Sem rascunho), período, Limpar e
  busca à direita.
- **Tabela:** cartão com borda, cabeçalho em 12 px na cor secundária, linhas em 13 px; marcas em
  pílulas; botão Imprimir em degradê. Contagem e páginas no rodapé.
- **Tela de erro:** mesma fonte, cores e botão.

## Verificação
Testes e build passam; conferência visual no navegador em tela larga e estreita; a impressão do
relatório continua igual.
