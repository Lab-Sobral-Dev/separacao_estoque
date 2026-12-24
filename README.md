# Separação de estoque

Relatório de separação (Embalagem e Matéria-prima) **antes** da transferência: os lotes vêm do
rascunho de transferência salvo no SAP. Somente leitura, pela API do HANA.

Desenho: `docs/superpowers/specs/2026-12-24-separacao-estoque-design.md`.

## Como usar

1. No SAP, salve a transferência da solicitação como **rascunho**, com os lotes escolhidos.
2. Na página, escolha a aba, ache a OP e clique em **Imprimir**.
3. Separe e confira no papel; depois efetive a transferência no SAP.

`SEM LOTE` no papel = item controlado por lote sem lote no rascunho.
O rascunho não reserva o lote: outro documento pode consumi-lo antes da efetivação.

## Variáveis (`.env`, nunca versionado)

| Variável | Uso |
|---|---|
| `HANA_API_URL` | endereço da API, terminando em `?query=` |
| `HANA_API_KEY` | chave da API. **Se tiver `$`, escreva `\$`** |
| `HANA_SCHEMA` | padrão `SBO_LAB_SOBRAL_PRD` |
| `DOCKING_SECRET` | segredo do acoplamento, 32+ caracteres (`openssl rand -hex 32`); use um próprio deste painel |
| `FRAME_ANCESTORS` | quem pode embutir em iframe. Padrão: os endereços do Gestão SBR |
| `COOKIE_SECURE` | `true` somente com HTTPS |

## Rodar

```bash
npm install
npm run dev -- -H 127.0.0.1   # sem DOCKING_SECRET fica aberto: deixe só na sua máquina
npm test
```

## Publicar

```bash
docker build -t separacao-estoque .
docker run -d -p 3000:3000 --env-file .env separacao-estoque
```

Em produção, sem `DOCKING_SECRET` válido a página responde 503. No Gestão SBR, cadastre o produto
**`separacao-estoque`** com o mesmo segredo; ele abre `GET /api/auth/sso?token=<JWT HS256, 60 s>`
com `sub` e `produto`. Como o cookie é `SameSite=Lax`, os dois precisam estar no mesmo domínio.

## Atenção

A API do HANA responde só em **HTTP** (chave e dados sem criptografia). Ela também recusa consultas
longas (HTTP 404): há um teste que limita o tamanho de cada uma.
