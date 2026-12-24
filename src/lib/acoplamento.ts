// Acoplamento ao Gestão SBR: ele autentica e abre o painel com um JWT HS256 de 60 s,
// que aqui vira cookie de sessão. Só Web Crypto, pois também roda no middleware (Edge).
export const COOKIE = 'sep_sessao';
export const VIDA_SESSAO_S = 12 * 3600;
const PRODUTO = 'separacao-estoque';
const TETO_EXP_TOKEN_S = 5 * 60;
const SEGREDO_MINIMO = 32;

type Ambiente = { DOCKING_SECRET?: string; NODE_ENV?: string };

const utf8 = new TextEncoder();
const paraB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const lerJson = (s: string) => JSON.parse(new TextDecoder().decode(deB64(s)));

const chave = (segredo: string) =>
  crypto.subtle.importKey('raw', utf8.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

const conferir = async (assinatura: string, dados: string, segredo: string) =>
  crypto.subtle.verify('HMAC', await chave(segredo), deB64(assinatura), utf8.encode(dados));

export async function verificarToken(token: string, segredo: string, agora = Date.now()): Promise<string | null> {
  const [h, p, s, resto] = token.split('.');
  if (!h || !p || !s || resto !== undefined) return null;
  try {
    if (lerJson(h).alg !== 'HS256' || !(await conferir(s, `${h}.${p}`, segredo))) return null;
    const { sub, produto, exp } = lerJson(p);
    if (produto !== PRODUTO || typeof sub !== 'string' || !sub || typeof exp !== 'number') return null;
    const restante = exp - agora / 1000;
    return restante > 0 && restante <= TETO_EXP_TOKEN_S ? sub : null;
  } catch {
    return null;
  }
}

// O prefixo impede que um token do Gestão, ou o cookie de outro painel, sirva como sessão.
export async function assinarSessao(sub: string, segredo: string, agora = Date.now()): Promise<string> {
  const corpo = paraB64(utf8.encode(JSON.stringify({ sub, exp: Math.floor(agora / 1000) + VIDA_SESSAO_S })));
  const assinatura = await crypto.subtle.sign('HMAC', await chave(segredo), utf8.encode(`sessao:${PRODUTO}:${corpo}`));
  return `${corpo}.${paraB64(new Uint8Array(assinatura))}`;
}

export async function lerSessao(valor: string | undefined, segredo: string, agora = Date.now()): Promise<string | null> {
  const [corpo, assinatura, resto] = (valor ?? '').split('.');
  if (!corpo || !assinatura || resto !== undefined) return null;
  try {
    if (!(await conferir(assinatura, `sessao:${PRODUTO}:${corpo}`, segredo))) return null;
    const { sub, exp } = lerJson(corpo);
    return typeof sub === 'string' && sub && exp * 1000 > agora ? sub : null;
  } catch {
    return null;
  }
}

/** Sem segredo só fica aberto fora de produção; segredo curto bloqueia. */
export function modoAcesso(env: Ambiente): 'aberto' | 'protegido' | 'bloqueado' {
  if (env.DOCKING_SECRET) return env.DOCKING_SECRET.length >= SEGREDO_MINIMO ? 'protegido' : 'bloqueado';
  return env.NODE_ENV === 'production' ? 'bloqueado' : 'aberto';
}

export async function situacaoAcesso(cookie: string | undefined, env: Ambiente): Promise<200 | 401 | 503> {
  const modo = modoAcesso(env);
  if (modo === 'aberto') return 200;
  if (modo === 'bloqueado') return 503;
  return (await lerSessao(cookie, env.DOCKING_SECRET!)) ? 200 : 401;
}

const ORIGENS_PADRAO = 'http://gestao.labsobralnet.ind https://gestao.laboratoriosobral.com.br';

/** CSP que diz quem pode embutir o painel em iframe. */
export function politicaFrame(env: Record<string, string | undefined>): string {
  return `frame-ancestors 'self' ${env.FRAME_ANCESTORS || ORIGENS_PADRAO}`;
}
