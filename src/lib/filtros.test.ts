import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILTROS_PADRAO, filtrar, lerFiltros, paginar, subtitulo } from './filtros.ts';
import type { ItemLista } from './lista.ts';

const item = (solic: string, data: string, extra: Partial<ItemLista> = {}): ItemLista => ({
  solic, solicNum: solic, data, op: '364', produto: 'XAROPE', loteOp: '260364',
  rascunho: null, variosRascunhos: false, ...extra,
});
const com = { id: '10', num: '1', data: '01/09/2026', aguardando: false };
const itens = [
  item('1', '30/01/2026'),
  item('2', '15/09/2026', { rascunho: com }),
  item('3', '07/12/2026', { produto: 'Óleo de Rícino', op: '461' }),
];
const ids = (f: Partial<typeof FILTROS_PADRAO>) => filtrar(itens, { ...FILTROS_PADRAO, ...f }).map((i) => i.solic);

test('sem filtro nada se esconde', () => assert.deepEqual(ids({}), ['1', '2', '3']));

test('busca por OP, lote ou produto, sem diferenciar maiúsculas', () => {
  assert.deepEqual(ids({ busca: ' 461 ' }), ['3']);
  assert.deepEqual(ids({ busca: 'óleo' }), ['3']);
});

test('com ou sem rascunho', () => {
  assert.deepEqual(ids({ rascunho: 'com' }), ['2']);
  assert.deepEqual(ids({ rascunho: 'sem' }), ['1', '3']);
});

test('período inclui os dois extremos e aceita um lado só', () => {
  assert.deepEqual(ids({ de: '2026-09-15', ate: '2026-12-07' }), ['2', '3']);
  assert.deepEqual(ids({ ate: '2026-01-30' }), ['1']);
  assert.deepEqual(ids({ de: '2026-12-08' }), []);
});

test('páginas de 20; página fora do intervalo é ajustada', () => {
  const lista = Array.from({ length: 62 }, (_, i) => i);
  assert.deepEqual(paginar(lista, 1), { visiveis: lista.slice(0, 20), pagina: 1, paginas: 4, inicio: 1, fim: 20, total: 62 });
  assert.deepEqual(paginar(lista, 9), { visiveis: [60, 61], pagina: 4, paginas: 4, inicio: 61, fim: 62, total: 62 });
  assert.deepEqual(paginar([], 3), { visiveis: [], pagina: 1, paginas: 1, inicio: 0, fim: 0, total: 0 });
});

test('filtros guardados: conteúdo estragado volta ao padrão', () => {
  for (const ruim of [null, '', 'x', 'null', '[1]', '{"rascunho":"talvez","pagina":-2,"de":5}'])
    assert.deepEqual(lerFiltros(ruim), FILTROS_PADRAO, String(ruim));
  const bom = { busca: 'a', rascunho: 'sem', de: '2026-01-01', ate: '', pagina: 3 };
  assert.deepEqual(lerFiltros(JSON.stringify(bom)), bom);
});

test('subtítulo conta solicitações, não linhas', () => {
  assert.equal(subtitulo('Embalagem', [item('1', '30/01/2026'), item('1', '30/01/2026'), item('2', '30/01/2026')]), 'Embalagem · 2 solicitações');
  assert.equal(subtitulo('Matéria-prima', [item('1', '30/01/2026')]), 'Matéria-prima · 1 solicitação');
  assert.equal(subtitulo('Embalagem', []), 'Embalagem · 0 solicitações');
});
