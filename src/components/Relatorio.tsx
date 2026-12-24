import Link from 'next/link';
import BotaoImprimir from './BotaoImprimir';
import type { Area } from '@/lib/consultas';
import type { Relatorio as Dados } from '@/lib/relatorio';

const quantidade = (n: number | null) =>
  n === null ? '' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 6 });

const Assinatura = ({ rotulo }: { rotulo: string }) => (
  <div className="flex items-end gap-2 whitespace-nowrap">
    {rotulo}:<span className="flex-1 border-b border-black" />
    DATA: ___/___/___ HORA: ____:____
  </div>
);

type Props = { area: Area; dados: Dados; rascunhoId?: string };

export default function Relatorio({ area, dados, rascunhoId }: Props) {
  const { cabecalho: c, grupos } = dados;
  const rascunho = c.rascunhoNum ? `${c.rascunhoNum} (interno ${rascunhoId})` : 'sem rascunho';
  const colunas = [
    'Cód. material', 'Descrição', 'Depósito', 'Lote Sobral', 'Status', 'Vencimento', 'Quantidade do depósito',
    area === 'ME' ? 'Quantidade separada' : 'Sub-lote',
  ];
  const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Fortaleza' });

  return (
    <main className="mx-auto max-w-[210mm] p-4 print:max-w-none print:p-0">
      <div className="mb-3 flex justify-between print:hidden">
        <Link href={`/?area=${area}`} className="text-marca-dark underline">Voltar à lista</Link>
        <BotaoImprimir />
      </div>
      <article className="bg-white p-4 text-[11px] text-black shadow print:p-0 print:shadow-none">
        <div className="flex gap-4 border border-black p-3">
          <img src="/logo-sobral.png" alt="Laboratório Sobral" className="h-24 w-24 object-contain" />
          <div className="flex-1 space-y-2">
            <div className="flex justify-between gap-2">
              <h1 className="text-base uppercase">Relatório de separação de estoque - {area}</h1>
              <span>DATA: {hoje}</span>
            </div>
            <div>PRODUTO: {c.produto}</div>
            <div>
              LOTE: {c.loteOp}
              <span className="ml-6">OP: {c.op || '—'}</span>
              <span className="ml-6">SOLICITAÇÃO: {c.solicNum}</span>
              <span className="ml-6">RASCUNHO: {rascunho}</span>
              {c.aguardando && <strong className="ml-6">AGUARDANDO APROVAÇÃO</strong>}
            </div>
            <Assinatura rotulo="SEPARADO POR" />
            <Assinatura rotulo="CONFERIDO POR" />
          </div>
        </div>
        <p className="my-2"><strong>OBS:</strong> {c.obs}</p>
        <table className="w-full border-collapse">
          <thead>
            {/* Identifica as folhas seguintes, caso se separem. */}
            <tr className="hidden print:table-row">
              <th colSpan={8} className="text-left font-normal">
                {area} · Solicitação {c.solicNum} · OP {c.op || '—'} · {c.produto} · Lote {c.loteOp || '—'} · Rascunho {rascunho}
              </th>
            </tr>
            <tr className="border-b-2 border-black uppercase">
              {colunas.map((t) => (
                <th key={t} className={`px-1 py-1 align-bottom ${t === 'Quantidade do depósito' ? 'text-right' : 'text-left'}`}>{t}</th>
              ))}
            </tr>
          </thead>
          {grupos.map((g, n) => (
            <tbody key={n} className="break-inside-avoid">
              <tr>
                <td colSpan={8} className="border-b border-dotted border-gray-400 pt-1 font-bold">
                  QUANTIDADE DA OP: <span className="ml-2 font-normal">{quantidade(g.qtdOp)}</span>
                </td>
              </tr>
              {g.linhas.map((l, m) => (
                <tr key={m} className="border-b border-black">
                  <td className="px-1 py-1">{l.item}</td>
                  <td className="px-1 py-1">{l.descricao}</td>
                  <td className="px-1 py-1">{l.deposito}</td>
                  <td className="px-1 py-1">
                    {l.semLote ? <strong className="border-2 border-black px-1 whitespace-nowrap">SEM LOTE</strong> : l.lote}
                  </td>
                  <td className="px-1 py-1">{l.status}</td>
                  <td className="px-1 py-1">{l.vencimento}</td>
                  <td className="px-1 py-1 text-right">{quantidade(l.qtd)}</td>
                  <td className="w-24 px-1 py-1" />
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </article>
    </main>
  );
}
