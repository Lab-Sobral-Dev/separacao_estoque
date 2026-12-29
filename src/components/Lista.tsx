'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Area } from '@/lib/consultas';
import { FILTROS_PADRAO, filtrar, lerFiltros, paginar, subtitulo, type Filtros } from '@/lib/filtros';
import type { ItemLista } from '@/lib/lista';

const AREAS: [Area, string][] = [['ME', 'Embalagem'], ['MP', 'Matéria-prima']];
const RASCUNHOS: [Filtros['rascunho'], string][] = [['todos', 'Todos'], ['com', 'Com rascunho'], ['sem', 'Sem rascunho']];
const Marca = ({ children }: { children: string }) => (
  <span className="inline-block whitespace-nowrap rounded-full bg-marca-50 px-2 py-0.5 text-xs text-marca-dark">{children}</span>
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

  const filtrados = filtrar(itens, filtros);
  const { visiveis, pagina, paginas, inicio, fim, total } = paginar(filtrados, filtros.pagina);
  const irPara = (n: number) => gravar({ ...filtros, pagina: n });
  const nomeArea = AREAS.find(([a]) => a === area)![1];
  const botaoPagina = (ativo: boolean) =>
    `rounded-nav border px-3 py-1 disabled:opacity-40 ${ativo ? 'border-marca-dark bg-degrade text-white' : 'border-linha bg-white'}`;
  const campo = 'rounded-nav border border-linha bg-white px-3 py-1.5 text-ink';

  return (
    <div className="flex min-h-screen flex-col bg-fundo font-painel md:flex-row">
      <nav className="flex shrink-0 flex-col gap-1 border-b border-linha bg-white p-4 md:w-[220px] md:border-b-0 md:border-r">
        <div className="flex items-center gap-2.5 px-1 pb-4 pt-1">
          <div aria-hidden className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-nav bg-degrade font-bold text-white">
            S
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold">Lab. Sobral</span>
            <span className="text-xs text-ink-light">Separação de estoque</span>
          </div>
        </div>
        {AREAS.map(([a, nome]) => (
          <Link
            key={a}
            href={`/?area=${a}`}
            aria-current={a === area ? 'page' : undefined}
            className={`rounded-nav px-3 py-2.5 text-sm ${a === area ? 'bg-marca-50 font-medium text-marca-dark' : 'hover:bg-fundo'}`}
          >
            {nome}
          </Link>
        ))}
      </nav>

      <main className="min-w-0 flex-1">
        <header className="flex h-[72px] flex-col justify-center border-b border-linha bg-white px-4 md:px-8">
          <h1 className="text-[19px] font-bold">Separação de estoque</h1>
          <span className="text-xs text-ink-light">{subtitulo(nomeArea, filtrados)}</span>
        </header>

        <div className="flex flex-col gap-5 p-4 md:p-8">
          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <div role="group" aria-label="Rascunho" className="flex flex-wrap gap-2">
              {RASCUNHOS.map(([valor, texto]) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={filtros.rascunho === valor}
                  onClick={() => mudar({ rascunho: valor })}
                  className={`rounded-full border px-3.5 py-1.5 ${filtros.rascunho === valor ? 'border-marca-dark bg-marca-50 text-marca-dark' : 'border-linha bg-white'}`}
                >
                  {texto}
                </button>
              ))}
            </div>
            <label className="text-ink-light">
              Data de{' '}
              <input type="date" value={filtros.de} onChange={(e) => mudar({ de: e.target.value })} className={campo} />
            </label>
            <label className="text-ink-light">
              até{' '}
              <input type="date" value={filtros.ate} onChange={(e) => mudar({ ate: e.target.value })} className={campo} />
            </label>
            <button type="button" onClick={() => gravar(FILTROS_PADRAO)} className="text-marca-dark underline">
              Limpar
            </button>
            <input
              type="search"
              aria-label="Buscar OP, lote ou produto"
              value={filtros.busca}
              onChange={(e) => mudar({ busca: e.target.value })}
              placeholder="Buscar OP, lote ou produto"
              className={`${campo} w-full sm:ml-auto sm:w-64`}
            />
          </div>

          <div className="overflow-x-auto rounded-tabela border border-linha bg-white">
            <table className="w-full text-[13px]">
              <thead className="text-left text-xs text-ink-light">
                <tr>
                  {['OP', 'Produto', 'Lote', 'Solicitação', 'Data', 'Rascunho', ''].map((t) => (
                    <th key={t} className={`whitespace-nowrap px-3 py-2.5 font-medium ${t ? '' : 'sticky right-0 bg-white'}`}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visiveis.map((i) => (
                  <tr key={`${i.solic}-${i.rascunho?.id ?? ''}`} className="border-t border-linha">
                    <td className="px-3 py-2.5">{i.op}</td>
                    <td className="min-w-[10rem] px-3 py-2.5">{i.produto}</td>
                    <td className="px-3 py-2.5">{i.loteOp}</td>
                    <td className="px-3 py-2.5">{i.solicNum}</td>
                    <td className="px-3 py-2.5">{i.data}</td>
                    <td className="min-w-[10rem] px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {i.rascunho ? `${i.rascunho.num} (interno ${i.rascunho.id}) de ${i.rascunho.data}` : <Marca>sem rascunho</Marca>}
                      {i.variosRascunhos && <Marca>mais de um rascunho</Marca>}
                      {i.rascunho?.aguardando && <Marca>aguardando aprovação</Marca>}
                      </div>
                    </td>
                    {/* Fixa à direita: em larguras médias a tabela rola e o botão continua à vista. */}
                    <td className="sticky right-0 bg-white px-3 py-2.5 text-right">
                      <Link
                        href={`/relatorio/${i.solic}?area=${area}${i.rascunho ? `&rascunho=${i.rascunho.id}` : ''}`}
                        prefetch={false}
                        className="inline-block whitespace-nowrap rounded-nav bg-degrade px-4 py-1.5 font-bold text-white hover:brightness-105"
                      >
                        Imprimir
                      </Link>
                    </td>
                  </tr>
                ))}
                {total === 0 && (
                  <tr>
                    <td colSpan={7} className="border-t border-linha px-3 py-6 text-center text-ink-light">
                      Nenhuma solicitação pendente encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-ink-light">
            <span>{inicio}–{fim} de {total}</span>
            {paginas > 1 && (
              <nav aria-label="Páginas" className="flex flex-wrap gap-1">
                <button type="button" disabled={pagina === 1} onClick={() => irPara(pagina - 1)} className={botaoPagina(false)}>‹ Anterior</button>
                {Array.from({ length: paginas }, (_, n) => n + 1).map((n) => (
                  <button key={n} type="button" aria-current={n === pagina ? 'page' : undefined} onClick={() => irPara(n)} className={botaoPagina(n === pagina)}>{n}</button>
                ))}
                <button type="button" disabled={pagina === paginas} onClick={() => irPara(pagina + 1)} className={botaoPagina(false)}>Próxima ›</button>
              </nav>
            )}
          </footer>
        </div>
      </main>
    </div>
  );
}
