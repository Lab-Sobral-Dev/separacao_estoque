import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregarLista, carregarRelatorio } from './dados.ts';
import type { Linha } from './hana.ts';

const falhaNaSegunda = () => {
  let n = 0;
  return async (): Promise<Linha[]> => {
    if (++n === 2) throw new Error('API do HANA respondeu HTTP 500');
    return [{ LINHA: '0', SOLIC: '1', ITEM: '1' }];
  };
};

test('falha em uma das consultas: erro, nunca dados parciais', async () => {
  await assert.rejects(carregarLista('ME', falhaNaSegunda()), /HTTP 500/);
  await assert.rejects(carregarRelatorio('1', 'ME', '2', falhaNaSegunda()), /HTTP 500/);
});

test('sem rascunho no link, mas já existe um no SAP: avisa em vez de imprimir sem lotes', async () => {
  const consultar = async (sql: string): Promise<Linha[]> => {
    if (sql.includes('"ODRF"')) {
      assert.match(sql, /R\."DocEntry"=1 /);
      return [{ SOLIC: '1', RASC: '2' }];
    }
    return [{ LINHA: '0', ITEM: '1' }];
  };
  assert.deepEqual(await carregarRelatorio('1', 'ME', null, consultar), { aviso: 'ha-rascunho' });
});

test('sem rascunho no SAP: relatório normal, sem consultar lotes', async () => {
  const consultar = async (sql: string): Promise<Linha[]> => {
    assert.doesNotMatch(sql, /DRF16/);
    return sql.includes('"ODRF"') ? [] : [{ LINHA: '0', ITEM: '1' }];
  };
  assert.ok('grupos' in (await carregarRelatorio('1', 'ME', null, consultar)));
});
