'use client';

import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

export default function Erro({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="min-h-screen bg-fundo p-8 text-center font-painel">
      <div className="mx-auto max-w-md rounded-cartao border border-linha bg-white p-8">
      <p className="mb-4">Não foi possível buscar os dados no SAP. Nenhum relatório foi gerado.</p>
      <button
        onClick={() => startTransition(() => { router.refresh(); reset(); })}
        className="rounded-nav bg-degrade px-4 py-1.5 font-bold text-white hover:brightness-105"
      >
        Tentar de novo
      </button>
      </div>
    </main>
  );
}
