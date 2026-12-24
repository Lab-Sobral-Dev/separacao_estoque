'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Area } from '@/lib/consultas';
import type { ItemLista } from '@/lib/lista';

const ABAS: [Area, string][] = [['ME', 'Embalagem'], ['MP', 'Matéria-prima']];
const Marca = ({ children }: { children: string }) => (
  <span className="ml-2 rounded bg-marca-50 px-2 py-0.5 text-xs text-marca-dark">{children}</span>
);

export default function Lista({ area, itens }: { area: Area; itens: ItemLista[] }) {
  const [busca, setBusca] = useState('');
  const termo = busca.trim().toLowerCase();
  const visiveis = itens.filter((i) => `${i.op} ${i.loteOp} ${i.produto}`.toLowerCase().includes(termo));

  return (
    <main className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex flex-wrap items-center gap-4">
        <img src="/logo-sobral.png" alt="Laboratório Sobral" className="h-10" />
        <h1 className="text-xl font-semibold">Separação de estoque</h1>
        <nav className="flex gap-1">
          {ABAS.map(([a, nome]) => (
            <Link
              key={a}
              href={`/?area=${a}`}
              className={`rounded px-3 py-1 text-sm ${a === area ? 'bg-marca text-white' : 'bg-white text-ink-light'}`}
            >
              {nome}
            </Link>
          ))}
        </nav>
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar OP, lote ou produto"
          className="ml-auto w-64 rounded border border-linha px-3 py-1 text-sm"
        />
      </header>
      <div className="overflow-x-auto rounded bg-white shadow">
        <table className="w-full text-sm">
          <thead className="border-b border-linha text-left text-ink-light">
            <tr>
              {['OP', 'Produto', 'Lote', 'Solicitação', 'Data', 'Rascunho', ''].map((t) => (
                <th key={t} className="px-3 py-2 font-medium">{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visiveis.map((i) => (
              <tr key={`${i.solic}-${i.rascunho?.id ?? ''}`} className="border-b border-linha">
                <td className="px-3 py-2">{i.op}</td>
                <td className="px-3 py-2">{i.produto}</td>
                <td className="px-3 py-2">{i.loteOp}</td>
                <td className="px-3 py-2">{i.solicNum}</td>
                <td className="px-3 py-2">{i.data}</td>
                <td className="px-3 py-2">
                  {i.rascunho ? `${i.rascunho.num} (interno ${i.rascunho.id}) de ${i.rascunho.data}` : <Marca>sem rascunho</Marca>}
                  {i.variosRascunhos && <Marca>mais de um rascunho</Marca>}
                  {i.rascunho?.aguardando && <Marca>aguardando aprovação</Marca>}
                </td>
                <td className="px-3 py-2 text-right">
                  <Link
                    href={`/relatorio/${i.solic}?area=${area}${i.rascunho ? `&rascunho=${i.rascunho.id}` : ''}`}
                    prefetch={false}
                    className="rounded bg-marca px-3 py-1 text-white hover:bg-marca-dark"
                  >
                    Imprimir
                  </Link>
                </td>
              </tr>
            ))}
            {visiveis.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-ink-light">Nenhuma solicitação pendente encontrada.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
