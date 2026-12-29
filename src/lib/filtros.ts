import type { ItemLista } from './lista.ts';

export type Filtros = { busca: string; rascunho: 'todos' | 'com' | 'sem'; de: string; ate: string; pagina: number };

export const FILTROS_PADRAO: Filtros = { busca: '', rascunho: 'todos', de: '', ate: '', pagina: 1 };
export const POR_PAGINA = 20;

/** "dd/mm/aaaa" → "aaaa-mm-dd", o formato do campo de data. */
const iso = (data: string) => data.split('/').reverse().join('-');

export function filtrar(itens: ItemLista[], f: Filtros): ItemLista[] {
  const termo = f.busca.trim().toLowerCase();
  return itens.filter(
    (i) =>
      `${i.op} ${i.loteOp} ${i.produto}`.toLowerCase().includes(termo) &&
      (f.rascunho === 'todos' || (f.rascunho === 'com') === (i.rascunho !== null)) &&
      (!f.de || iso(i.data) >= f.de) &&
      (!f.ate || iso(i.data) <= f.ate),
  );
}

export function paginar<T>(lista: T[], pedida: number) {
  const total = lista.length;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(Math.max(1, pedida), paginas);
  const primeiro = (pagina - 1) * POR_PAGINA;
  const visiveis = lista.slice(primeiro, primeiro + POR_PAGINA);
  return { visiveis, pagina, paginas, inicio: total ? primeiro + 1 : 0, fim: primeiro + visiveis.length, total };
}

/** "Embalagem · 2 solicitações": solicitação com dois rascunhos conta uma vez. */
export function subtitulo(area: string, itens: ItemLista[]) {
  const n = new Set(itens.map((i) => i.solic)).size;
  return `${area} · ${n} ${n === 1 ? 'solicitação' : 'solicitações'}`;
}

/** Lê os filtros guardados no navegador; o que não for válido vira o padrão. */
export function lerFiltros(guardado: string | null): Filtros {
  let v: Partial<Record<keyof Filtros, unknown>> = {};
  try {
    v = JSON.parse(guardado ?? '') ?? {};
  } catch {
    return FILTROS_PADRAO;
  }
  const texto = (x: unknown) => (typeof x === 'string' ? x : '');
  return {
    busca: texto(v.busca),
    rascunho: v.rascunho === 'com' || v.rascunho === 'sem' ? v.rascunho : 'todos',
    de: texto(v.de),
    ate: texto(v.ate),
    pagina: Number.isInteger(v.pagina) && (v.pagina as number) > 0 ? (v.pagina as number) : 1,
  };
}
