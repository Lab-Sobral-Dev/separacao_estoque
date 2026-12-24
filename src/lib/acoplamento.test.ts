import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { COOKIE, assinarSessao, lerSessao, modoAcesso, politicaFrame, situacaoAcesso, verificarToken } from './acoplamento.ts';

const SEGREDO = 's'.repeat(32);
const AGORA = Date.parse('2026-12-23T12:00:00Z');
const seg = AGORA / 1000;
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

function jwt(corpo: object = {}, cabecalho: object = { alg: 'HS256', typ: 'JWT' }, segredo = SEGREDO) {
  const dados = `${b64(cabecalho)}.${b64({ sub: 'joao', produto: 'separacao-estoque', exp: seg + 60, ...corpo })}`;
  return `${dados}.${createHmac('sha256', segredo).update(dados).digest('base64url')}`;
}
const ver = (t: string) => verificarToken(t, SEGREDO, AGORA);

test('token válido devolve o login', async () => {
  assert.equal(await ver(jwt()), 'joao');
});

test('token recusado', async () => {
  const ruins = {
    produto: jwt({ produto: 'sta-kpis' }),
    alg: jwt({}, { alg: 'none' }),
    assinatura: jwt({}, undefined, 'x'.repeat(32)),
    expirado: jwt({ exp: seg - 1 }),
    longe: jwt({ exp: seg + 3600 }),
    semSub: jwt({ sub: '' }),
    lixo: 'a.b.c',
  };
  for (const [nome, t] of Object.entries(ruins)) assert.equal(await ver(t), null, nome);
});

test('sessão: vale 12 h, recusa adulterada e vencida', async () => {
  const s = await assinarSessao('joao', SEGREDO, AGORA);
  assert.equal(await lerSessao(s, SEGREDO, AGORA + 11 * 3600_000), 'joao');
  assert.equal(await lerSessao(s, SEGREDO, AGORA + 13 * 3600_000), null);
  const [, assinatura] = s.split('.');
  assert.equal(await lerSessao(`${b64({ sub: 'outro', exp: seg + 999 })}.${assinatura}`, SEGREDO, AGORA), null);
  assert.equal(await lerSessao(undefined, SEGREDO, AGORA), null);
});

test('modo de acesso', () => {
  assert.equal(modoAcesso({ DOCKING_SECRET: SEGREDO, NODE_ENV: 'production' }), 'protegido');
  assert.equal(modoAcesso({ NODE_ENV: 'development' }), 'aberto');
  assert.equal(modoAcesso({ NODE_ENV: 'production' }), 'bloqueado');
  assert.equal(modoAcesso({ DOCKING_SECRET: 'curto', NODE_ENV: 'development' }), 'bloqueado');
});

test('situação do pedido: 200, 401 ou 503', async () => {
  const env = { DOCKING_SECRET: SEGREDO, NODE_ENV: 'production' };
  assert.equal(await situacaoAcesso(undefined, env), 401);
  assert.equal(await situacaoAcesso(await assinarSessao('joao', SEGREDO), env), 200);
  assert.equal(await situacaoAcesso(undefined, { NODE_ENV: 'production' }), 503);
  assert.equal(await situacaoAcesso(undefined, { NODE_ENV: 'development' }), 200);
});

test('origens que podem embutir o painel', () => {
  assert.match(politicaFrame({}), /http:\/\/gestao\.labsobralnet\.ind https:\/\/gestao\.laboratoriosobral\.com\.br/);
  assert.equal(politicaFrame({ FRAME_ANCESTORS: 'https://x' }), "frame-ancestors 'self' https://x");
});

test('cookie próprio, sem colidir com os outros painéis', () => {
  assert.equal(COOKIE, 'sep_sessao');
});

test('cookie de outro painel com o mesmo segredo não vale aqui', async () => {
  const corpo = b64({ sub: 'joao', exp: seg + 999 });
  const deOutro = `${corpo}.${createHmac('sha256', SEGREDO).update(`sessao:${corpo}`).digest('base64url')}`;
  assert.equal(await lerSessao(deOutro, SEGREDO, AGORA), null);
});
