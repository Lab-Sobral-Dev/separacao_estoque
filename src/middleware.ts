import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, politicaFrame, situacaoAcesso } from '@/lib/acoplamento';

const MENSAGENS = {
  401: 'Sessão ausente. Abra a página pelo Gestão SBR.',
  503: 'Acesso não configurado (DOCKING_SECRET).',
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const publico = pathname.startsWith('/api/auth/') || pathname === '/api/healthz';
  const situacao = publico ? 200 : await situacaoAcesso(req.cookies.get(COOKIE)?.value, process.env);
  const resposta =
    situacao === 200 ? NextResponse.next() : NextResponse.json({ erro: MENSAGENS[situacao] }, { status: situacao });
  // Definido aqui, e não no next.config, para valer em tempo de execução.
  resposta.headers.set('Content-Security-Policy', politicaFrame(process.env));
  return resposta;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|logo-sobral.png).*)'],
};
