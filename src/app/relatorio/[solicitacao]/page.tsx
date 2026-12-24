import Link from 'next/link';
import { notFound } from 'next/navigation';
import Relatorio from '@/components/Relatorio';
import { carregarRelatorio } from '@/lib/dados';

export const dynamic = 'force-dynamic';

const INTEIRO = /^\d{1,9}$/;
const AVISOS = {
  'sem-itens': 'Esta solicitação não tem mais itens pendentes nesta área.',
  'ha-rascunho': 'Há um rascunho salvo no SAP para esta solicitação. Volte à lista e imprima a partir dele.',
  'rascunho-indisponivel': 'Este rascunho não está mais disponível (efetivado, excluído ou alterado). Volte à lista.',
};

type Props = {
  params: Promise<{ solicitacao: string }>;
  searchParams: Promise<{ area?: string; rascunho?: string }>;
};

export default async function Pagina({ params, searchParams }: Props) {
  const { solicitacao } = await params;
  const { area = 'ME', rascunho } = await searchParams;
  if ((area !== 'ME' && area !== 'MP') || !INTEIRO.test(solicitacao)) notFound();
  if (rascunho !== undefined && !INTEIRO.test(rascunho)) notFound();

  const relatorio = await carregarRelatorio(solicitacao, area, rascunho ?? null);
  if ('aviso' in relatorio)
    return (
      <main className="p-8 text-center">
        <p className="mb-4">{AVISOS[relatorio.aviso]}</p>
        <Link href={`/?area=${area}`} className="text-marca-dark underline">Voltar à lista</Link>
      </main>
    );
  return <Relatorio area={area} dados={relatorio} rascunhoId={rascunho} />;
}
