import { dataCurta, primeiroValor, type Linha } from './hana.ts';

export type ItemLista = {
  solic: string;
  solicNum: string;
  data: string;
  op: string;
  produto: string;
  loteOp: string;
  rascunho: { id: string; num: string; data: string; aguardando: boolean } | null;
  variosRascunhos: boolean;
};

/** "dd/mm/aaaa" → "aaaammdd", para ordenar. */
const chave = (data: string) => data.split('/').reverse().join('');

/** Uma linha por rascunho; solicitação sem rascunho aparece uma vez. */
export function montarLista(solicitacoes: Linha[], rascunhos: Linha[]): ItemLista[] {
  const unicas = new Map<string, Linha[]>();
  for (const s of solicitacoes) unicas.set(s.SOLIC!, [...(unicas.get(s.SOLIC!) ?? []), s]);

  return [...unicas.values()]
    .flatMap((linhas): ItemLista[] => {
      const [s] = linhas;
      const base = {
        solic: s.SOLIC!,
        solicNum: s.SOLIC_NUM ?? '',
        data: dataCurta(s.DATA),
        op: primeiroValor(linhas, 'OP'),
        produto: primeiroValor(linhas, 'PRODUTO'),
        loteOp: primeiroValor(linhas, 'LOTE_OP'),
      };
      const dela = rascunhos.filter((r) => r.SOLIC === s.SOLIC).sort((a, b) => Number(b.RASC) - Number(a.RASC));
      if (dela.length === 0) return [{ ...base, rascunho: null, variosRascunhos: false }];
      return dela.map((r) => ({
        ...base,
        rascunho: { id: r.RASC!, num: r.RASC_NUM ?? '', data: dataCurta(r.DATA), aguardando: r.APROV === 'W' },
        variosRascunhos: dela.length > 1,
      }));
    })
    .sort((a, b) => chave(b.data).localeCompare(chave(a.data)) || Number(b.solic) - Number(a.solic));
}
