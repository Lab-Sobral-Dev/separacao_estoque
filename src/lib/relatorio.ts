import { dataCurta, numeroHana, primeiroValor, type Linha } from './hana.ts';

export type LinhaRelatorio = {
  item: string;
  descricao: string;
  deposito: string;
  lote: string;
  status: string;
  vencimento: string;
  qtd: number | null;
  semLote: boolean;
};

export type Relatorio = {
  cabecalho: {
    produto: string;
    loteOp: string;
    op: string;
    solicNum: string;
    obs: string;
    rascunhoNum: string;
    aguardando: boolean;
  };
  grupos: { qtdOp: number | null; linhas: LinhaRelatorio[] }[];
};

export type Aviso = { aviso: 'sem-itens' | 'rascunho-indisponivel' | 'ha-rascunho' };

const STATUS: Record<string, string> = { '0': 'Liberado', '1': 'Não acessível', '2': 'Bloqueado' };

const chaveData = (data: string) => data.split('/').reverse().join('');

/** Todos os itens pendentes aparecem; o rascunho só preenche os lotes. */
export function montarRelatorio(itens: Linha[], lotes: Linha[], rascunho: string | null): Relatorio | Aviso {
  if (itens.length === 0) return { aviso: 'sem-itens' };
  if (rascunho !== null && lotes.length === 0) return { aviso: 'rascunho-indisponivel' };

  // Mais de uma OP vinculada repete a linha da solicitação.
  const unicos = [...new Map(itens.map((i) => [i.LINHA, i])).values()].sort(
    (a, b) => (a.ITEM! < b.ITEM! ? -1 : a.ITEM! > b.ITEM! ? 1 : Number(a.LINHA) - Number(b.LINHA)),
  );

  const grupos = unicos.map((i) => {
    const comum = { item: i.ITEM!, descricao: i.DESCR ?? '' };
    const controlado = i.LOTE_CTRL === 'Y';
    const doRascunho = lotes.filter((l) => l.LINHA === i.LINHA);
    const linhas: LinhaRelatorio[] = doRascunho.map((l) => ({
      ...comum,
      deposito: l.DEPOSITO ?? '',
      lote: l.LOTE ?? '',
      status: STATUS[l.STATUS ?? ''] ?? '',
      vencimento: dataCurta(l.VENC),
      qtd: numeroHana(l.LOTE ? l.QTD_LOTE : l.QTD_LINHA),
      semLote: controlado && !l.LOTE,
    }));
    if (linhas.length === 0)
      linhas.push({
        ...comum, deposito: i.DEPOSITO ?? '', lote: '', status: '', vencimento: '', qtd: null, semLote: controlado,
      });
    linhas.sort((a, b) => chaveData(a.vencimento).localeCompare(chaveData(b.vencimento)));
    return { qtdOp: numeroHana(i.QTD_OP), linhas };
  });

  return {
    cabecalho: {
      produto: primeiroValor(itens, 'PRODUTO'),
      loteOp: primeiroValor(itens, 'LOTE_OP'),
      op: primeiroValor(itens, 'OP'),
      solicNum: primeiroValor(itens, 'SOLIC_NUM'),
      obs: primeiroValor(itens, 'OBS'),
      rascunhoNum: lotes[0]?.RASC_NUM ?? '',
      aguardando: lotes[0]?.APROV === 'W',
    },
    grupos,
  };
}
