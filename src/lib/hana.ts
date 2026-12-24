// Cliente da API de leitura do HANA. Usar apenas no servidor.
export type Linha = Record<string, string | null>;

export async function consultarHana(sql: string, buscar: typeof fetch = fetch): Promise<Linha[]> {
  const { HANA_API_URL, HANA_API_KEY } = process.env;
  if (!HANA_API_URL || !HANA_API_KEY) throw new Error('HANA_API_URL e HANA_API_KEY não configuradas');
  const url = new URL(HANA_API_URL);
  url.searchParams.set('query', sql.replace(/\s+/g, ' ').replace(/;\s*$/, '').trim());
  const resposta = await buscar(url, {
    headers: { 'x-api-key': HANA_API_KEY.replace(/\\\$/g, '$') },
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(90_000),
  });
  if (!resposta.ok) throw new Error(`API do HANA respondeu HTTP ${resposta.status}`);
  let dados: unknown;
  try {
    dados = await resposta.json();
  } catch {
    throw new Error('Resposta inválida da API do HANA');
  }
  if (!Array.isArray(dados)) throw new Error('Resposta inválida da API do HANA');
  return dados as Linha[];
}

/** "10950,000000" → 10950. Vazio ou inválido → null. */
export function numeroHana(valor: string | null | undefined): number | null {
  if (!valor) return null;
  const n = Number(valor.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/** "dd/mm/aaaa HH:MM:SS" → "dd/mm/aaaa". */
export function dataCurta(valor: string | null | undefined): string {
  return (valor ?? '').slice(0, 10);
}

/** Primeiro valor preenchido da coluna: uma linha em branco não apaga as outras. */
export function primeiroValor(linhas: Linha[], coluna: string): string {
  return linhas.find((l) => l[coluna])?.[coluna] ?? '';
}
