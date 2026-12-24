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

test('sem rascunho não consulta lotes', async () => {
  const vistas: string[] = [];
  const r = await carregarRelatorio('1', 'ME', null, async (sql) => {
    vistas.push(sql);
    return [];
  });
  assert.deepEqual(r, { aviso: 'sem-itens' });
  assert.equal(vistas.length, 1);
});
