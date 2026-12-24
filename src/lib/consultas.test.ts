import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sqlItens, sqlLotes, sqlRascunhos, sqlSolicitacoes, type Area } from './consultas.ts';

const S = 'SBO_LAB_SOBRAL_PRD';
const ID = '999999999';
const todas = (a: Area) => [sqlSolicitacoes(a, S), sqlRascunhos(a, S), sqlItens(ID, a, S), sqlLotes(ID, ID, a, S)];

test('toda consulta cabe na URL da API', () => {
  for (const area of ['ME', 'MP'] as const)
    for (const sql of todas(area)) {
      const n = encodeURIComponent(sql.replace(/\s+/g, ' ').trim()).length;
      assert.ok(n <= 1900, `${n} caracteres: ${sql.slice(0, 60)}`);
    }
});

test('depósitos da área, pela linha da solicitação', () => {
  for (const sql of todas('ME')) assert.match(sql, /L\."FromWhsCod" IN \('01\.12','01\.13'\)/);
  for (const sql of todas('MP')) assert.match(sql, /L\."FromWhsCod" IN \('01\.14','01\.15'\)/);
});

test('rascunho: só transferência aberta, não cancelada e não rejeitada', () => {
  for (const sql of [sqlRascunhos('ME', S), sqlLotes(ID, ID, 'ME', S)])
    for (const trecho of [`"ObjType"='67'`, `"DocStatus"='O'`, `"CANCELED"='N'`, `"WddStatus"<>'N'`])
      assert.ok(sql.includes(trecho), trecho);
});

test('valor que não é inteiro ou área desconhecida não entram no SQL', () => {
  for (const ruim of ['1; DROP', '1 OR 1=1', '', '-1', '1.5', '1234567890']) {
    assert.throws(() => sqlItens(ruim, 'ME', S), ruim);
    assert.throws(() => sqlLotes(ID, ruim, 'ME', S), ruim);
  }
  assert.throws(() => sqlItens(ID, 'XX' as Area, S));
  assert.throws(() => sqlItens(ID, 'ME', 'x"; --'));
});
