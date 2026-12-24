'use client';

import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

export default function Erro({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="p-8 text-center">
      <p className="mb-4">Não foi possível buscar os dados no SAP. Nenhum relatório foi gerado.</p>
      <button
        onClick={() => startTransition(() => { router.refresh(); reset(); })}
        className="rounded bg-marca px-4 py-1 text-white hover:bg-marca-dark"
      >
        Tentar de novo
      </button>
    </main>
  );
}
