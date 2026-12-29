import Lista from '@/components/Lista';
import { carregarLista } from '@/lib/dados';

export const dynamic = 'force-dynamic';

export default async function Pagina({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const area = (await searchParams).area === 'MP' ? 'MP' : 'ME';
  return <Lista key={area} area={area} itens={await carregarLista(area)} />;
}
