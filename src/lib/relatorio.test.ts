import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarRelatorio, type Relatorio } from './relatorio.ts';

const item = (LINHA: string, ITEM: string, extra: object = {}) => ({
  LINHA, ITEM, DESCR: `item ${ITEM}`, DEPOSITO: '01.12', QTD_OP: '100,000000', LOTE_CTRL: 'Y',
  OBS: 'OP 364', OP: '364', PRODUTO: 'XAROPE', LOTE_OP: '260364', SOLIC_NUM: '638', ...extra,
});
const lote = (LINHA: string, LOTE: string, QTD_LOTE: string, extra: object = {}) => ({
  LINHA, DEPOSITO: '01.13', QTD_LINHA: '100,000000', LOTE, VENC: '14/05/2031 00:00:00',
  STATUS: '0', QTD_LOTE, RASC_NUM: '2646', APROV: '-', ...extra,
});
const ok = (r: ReturnType<typeof montarRelatorio>) => r as Relatorio;
const linhas = (r: ReturnType<typeof montarRelatorio>) => ok(r).grupos.flatMap((g) => g.linhas);

test('dois lotes dão duas linhas, cada uma com a sua quantidade', () => {
  const r = montarRelatorio([item('0', '854')], [lote('0', 'B', '40,000000'), lote('0', 'A', '30,000000', { VENC: '01/01/2030 00:00:00' })], '1');
  assert.deepEqual(linhas(r).map((l) => [l.lote, l.qtd, l.semLote]), [['A', 30, false], ['B', 40, false]]);
  assert.deepEqual(linhas(r)[0], {
    item: '854', descricao: 'item 854', deposito: '01.13', lote: 'A', status: 'Liberado',
    vencimento: '01/01/2030', qtd: 30, semLote: false,
  });
  assert.equal(ok(r).grupos[0].qtdOp, 100);
  assert.deepEqual(ok(r).cabecalho, { produto: 'XAROPE', loteOp: '260364', op: '364', solicNum: '638', obs: 'OP 364', rascunhoNum: '2646', aguardando: false });
});

test('controlado por lote sem lote, ou fora do rascunho, é destacado', () => {
  const r = montarRelatorio([item('0', '1'), item('1', '2')], [lote('0', '', '', { LOTE: '', VENC: '', STATUS: '' })], '1');
  assert.deepEqual(linhas(r).map((l) => [l.semLote, l.qtd, l.deposito]), [[true, 100, '01.13'], [true, null, '01.12']]);
});

test('sem controle de lote: sem destaque; fora do rascunho, sem quantidade', () => {
  const r = montarRelatorio([item('0', '1', { LOTE_CTRL: 'N' })], [], null);
  assert.deepEqual(linhas(r).map((l) => [l.lote, l.semLote, l.qtd]), [['', false, null]]);
  assert.equal(ok(r).cabecalho.rascunhoNum, '');
});

test('grupos em ordem de código', () => {
  const r = montarRelatorio([item('0', '90720'), item('1', '00531'), item('2', '218')], [], null);
  assert.deepEqual(linhas(r).map((l) => l.item), ['00531', '218', '90720']);
});

test('rascunho que já não existe: avisa em vez de imprimir sem lotes', () => {
  assert.deepEqual(montarRelatorio([item('0', '1')], [], '1'), { aviso: 'rascunho-indisponivel' });
});

test('solicitação sem itens pendentes: aviso, não relatório vazio', () => {
  assert.deepEqual(montarRelatorio([], [], null), { aviso: 'sem-itens' });
  assert.deepEqual(montarRelatorio([], [], '1'), { aviso: 'sem-itens' });
});

test('duas OPs vinculadas não duplicam itens nem lotes', () => {
  const r = montarRelatorio([item('0', '1'), item('0', '1', { OP: '999' })], [lote('0', 'A', '100,000000')], '1');
  assert.equal(linhas(r).length, 1);
});

test('solicitação e OP identificam a folha', () => {
  const c = ok(montarRelatorio([item('0', '1', { OP: '', PRODUTO: '', LOTE_OP: '' })], [], null)).cabecalho;
  assert.deepEqual([c.solicNum, c.op, c.loteOp], ['638', '', '']);
});

test('lote da OP em branco numa linha não apaga o das outras', () => {
  const r = montarRelatorio([item('0', '1', { LOTE_OP: '', PRODUTO: null, OP: '' }), item('1', '2')], [], null);
  const c = ok(r).cabecalho;
  assert.deepEqual([c.loteOp, c.produto, c.op], ['260364', 'XAROPE', '364']);
});
