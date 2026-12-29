'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Area } from '@/lib/consultas';
import { FILTROS_PADRAO, filtrar, lerFiltros, paginar, type Filtros } from '@/lib/filtros';
import type { ItemLista } from '@/lib/lista';

const ABAS: [Area, string][] = [['ME', 'Embalagem'], ['MP', 'Matéria-prima']];
const Marca = ({ children }: { children: string }) => (
  <span className="ml-2 rounded bg-marca-50 px-2 py-0.5 text-xs text-marca-dark">{children}</span>
);

export default function Lista({ area, itens }: { area: Area; itens: ItemLista[] }) {
  const [filtros, setFiltros] = useState(FILTROS_PADRAO);
  const chave = `separacao-filtros-${area}`;

  // Guardados na aba do navegador, para continuarem ao voltar do relatório.
  useEffect(() => {
    try {
      setFiltros(lerFiltros(sessionStorage.getItem(chave)));
    } catch {
      // Sem armazenamento (iframe restrito): segue com o padrão.
    }
  }, [chave]);

  const gravar = (novos: Filtros) => {
    setFiltros(novos);
    try {
      sessionStorage.setItem(chave, JSON.stringify(novos));
    } catch {}
  };
  // Mudar um filtro volta para a primeira página.
  const mudar = (parte: Partial<Filtros>) => gravar({ ...filtros, ...parte, pagina: 1 });

  const { visiveis, pagina, paginas, inicio, fim, total } = paginar(filtrar(itens, filtros), filtros.pagina);
  const irPara = (n: number) => gravar({ ...filtros, pagina: n });
  const botao = (ativo: boolean) =>
    `rounded px-3 py-1 disabled:opacity-40 ${ativo ? 'bg-marca text-white' : 'bg-white text-ink-light'}`;
  const campo = 'rounded border border-linha bg-white px-2 py-1';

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
          value={filtros.busca}
          onChange={(e) => mudar({ busca: e.target.value })}
          placeholder="Buscar OP, lote ou produto"
          className="ml-auto w-64 rounded border border-linha px-3 py-1 text-sm"
        />
      </header>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-sm text-ink-light">
        <label>
          Rascunho:{' '}
          <select
            value={filtros.rascunho}
            onChange={(e) => mudar({ rascunho: e.target.value as Filtros['rascunho'] })}
            className={campo}
          >
            <option value="todos">Todos</option>
            <option value="com">Com rascunho</option>
            <option value="sem">Sem rascunho</option>
          </select>
        </label>
        <label>
          Data: de{' '}
          <input type="date" value={filtros.de} onChange={(e) => mudar({ de: e.target.value })} className={campo} />
        </label>
        <label>
          até{' '}
          <input type="date" value={filtros.ate} onChange={(e) => mudar({ ate: e.target.value })} className={campo} />
        </label>
        <button onClick={() => gravar(FILTROS_PADRAO)} className="text-marca-dark underline">Limpar</button>
      </div>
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
            {total === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-ink-light">Nenhuma solicitação pendente encontrada.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-light">
        <span>{inicio}–{fim} de {total}</span>
        {paginas > 1 && (
          <nav className="flex flex-wrap gap-1">
            <button disabled={pagina === 1} onClick={() => irPara(pagina - 1)} className={botao(false)}>‹ Anterior</button>
            {Array.from({ length: paginas }, (_, n) => n + 1).map((n) => (
              <button key={n} onClick={() => irPara(n)} className={botao(n === pagina)}>{n}</button>
            ))}
            <button disabled={pagina === paginas} onClick={() => irPara(pagina + 1)} className={botao(false)}>Próxima ›</button>
          </nav>
        )}
      </footer>
    </main>
  );
}
