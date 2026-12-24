import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarLista } from './lista.ts';

const solic = (SOLIC: string, DATA: string, extra: object = {}) =>
  ({ SOLIC, SOLIC_NUM: `n${SOLIC}`, DATA, OP: '364', PRODUTO: 'XAROPE', LOTE_OP: '260364', ...extra });
const rasc = (SOLIC: string, RASC: string, extra: object = {}) =>
  ({ SOLIC, RASC, RASC_NUM: `n${RASC}`, DATA: '14/09/2026 00:00:00', APROV: '-', ...extra });

test('um rascunho dá uma linha; dois dão duas, marcadas', () => {
  const um = montarLista([solic('1', '01/09/2026 00:00:00')], [rasc('1', '10')]);
  assert.equal(um.length, 1);
  assert.deepEqual(um[0].rascunho, { id: '10', num: 'n10', data: '14/09/2026', aguardando: false });
  assert.equal(um[0].variosRascunhos, false);
  const dois = montarLista([solic('1', '01/09/2026 00:00:00')], [rasc('1', '10'), rasc('1', '11')]);
  assert.deepEqual(dois.map((i) => [i.rascunho?.id, i.variosRascunhos]), [['11', true], ['10', true]]);
});

test('sem rascunho e sem OP continua na lista', () => {
  const [item] = montarLista([solic('1', '01/09/2026 00:00:00', { OP: '', PRODUTO: null, LOTE_OP: null })], []);
  assert.equal(item.rascunho, null);
  assert.deepEqual([item.op, item.produto, item.loteOp], ['', '', '']);
});

test('aguardando aprovação é marcado', () => {
  assert.equal(montarLista([solic('1', '01/09/2026 00:00:00')], [rasc('1', '10', { APROV: 'W' })])[0].rascunho?.aguardando, true);
});

test('mais recentes primeiro, pela data e não pelo texto', () => {
  const r = montarLista([solic('1', '30/01/2026 00:00:00'), solic('2', '07/12/2026 00:00:00')], []);
  assert.deepEqual(r.map((i) => i.solic), ['2', '1']);
});

test('duas OPs na mesma solicitação não duplicam a linha', () => {
  const r = montarLista([solic('1', '01/09/2026 00:00:00'), solic('1', '01/09/2026 00:00:00', { OP: '999' })], []);
  assert.equal(r.length, 1);
});

test('linha sem lote da OP não esconde o lote das outras', () => {
  const data = '01/09/2026 00:00:00';
  const r = montarLista([solic('1', data, { LOTE_OP: '', PRODUTO: '', OP: '' }), solic('1', data)], []);
  assert.deepEqual([r[0].loteOp, r[0].produto, r[0].op], ['260364', 'XAROPE', '364']);
});
