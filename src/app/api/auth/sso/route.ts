import { NextResponse } from 'next/server';
import { COOKIE, VIDA_SESSAO_S, assinarSessao, modoAcesso, verificarToken } from '@/lib/acoplamento';

export const dynamic = 'force-dynamic';

const erro = (mensagem: string, status: number) => NextResponse.json({ erro: mensagem }, { status });

export async function GET(request: Request) {
  if (modoAcesso(process.env) !== 'protegido') return erro('Acoplamento não configurado.', 503);
  const segredo = process.env.DOCKING_SECRET!;
  const token = new URL(request.url).searchParams.get('token');
  if (!token) return erro('Token ausente.', 400);
  const login = await verificarToken(token, segredo);
  if (!login) return erro('Token inválido ou expirado.', 401);
  // Location relativo: atrás de proxy, request.url não traz o host público.
  const resposta = new NextResponse(null, { status: 302, headers: { Location: '/' } });
  resposta.cookies.set(COOKIE, await assinarSessao(login, segredo), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: VIDA_SESSAO_S,
  });
  return resposta;
}
