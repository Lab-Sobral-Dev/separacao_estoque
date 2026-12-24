import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultarHana, dataCurta, numeroHana } from './hana.ts';

process.env.HANA_API_URL = 'http://hana.teste/api?query=';
process.env.HANA_API_KEY = 'a\\$b';

const responder = (corpo: string, status = 200) => (async () => new Response(corpo, { status })) as typeof fetch;

test('número do HANA: vírgula decimal; vazio ou inválido vira null, nunca NaN', () => {
  assert.equal(numeroHana('10950,000000'), 10950);
  assert.equal(numeroHana('0,500000'), 0.5);
  assert.equal(numeroHana(''), null);
  assert.equal(numeroHana(null), null);
  assert.equal(numeroHana(undefined), null);
  assert.equal(numeroHana('abc'), null);
});

test('data curta', () => {
  assert.equal(dataCurta('30/06/2029 00:00:00'), '30/06/2029');
  assert.equal(dataCurta(''), '');
  assert.equal(dataCurta(null), '');
});

test('envia a consulta numa linha só e a chave sem o escape', async () => {
  let visto: { url: URL; chave: string } | undefined;
  const buscar = (async (url: URL, init: RequestInit) => {
    visto = { url, chave: (init.headers as Record<string, string>)['x-api-key'] };
    return new Response('[{"A":"1"}]');
  }) as unknown as typeof fetch;
  assert.deepEqual(await consultarHana('SELECT 1\n  FROM x;', buscar), [{ A: '1' }]);
  assert.equal(visto!.url.searchParams.get('query'), 'SELECT 1 FROM x');
  assert.equal(visto!.chave, 'a$b');
});

test('resposta ruim vira erro, nunca lista vazia', async () => {
  await assert.rejects(consultarHana('SELECT 1', responder('x', 404)), /HTTP 404/);
  await assert.rejects(consultarHana('SELECT 1', responder('<html>')), /inválida/);
  await assert.rejects(consultarHana('SELECT 1', responder('{"erro":1}')), /inválida/);
});
