// Carrega lista e relatório. Usar apenas no servidor.
import { sqlItens, sqlLotes, sqlRascunhos, sqlSolicitacoes, type Area } from './consultas.ts';
import { consultarHana, type Linha } from './hana.ts';
import { montarLista } from './lista.ts';
import { montarRelatorio } from './relatorio.ts';

type Consultar = (sql: string) => Promise<Linha[]>;

const schema = () => process.env.HANA_SCHEMA || 'SBO_LAB_SOBRAL_PRD';

export async function carregarLista(area: Area, consultar: Consultar = consultarHana) {
  const [solicitacoes, rascunhos] = await Promise.all([
    consultar(sqlSolicitacoes(area, schema())),
    consultar(sqlRascunhos(area, schema())),
  ]);
  return montarLista(solicitacoes, rascunhos);
}

export async function carregarRelatorio(
  solicitacao: string,
  area: Area,
  rascunho: string | null,
  consultar: Consultar = consultarHana,
) {
  const [itens, doRascunho] = await Promise.all([
    consultar(sqlItens(solicitacao, area, schema())),
    consultar(
      rascunho === null
        ? sqlRascunhos(area, schema(), solicitacao)
        : sqlLotes(solicitacao, rascunho, area, schema()),
    ),
  ]);
  if (rascunho !== null) return montarRelatorio(itens, doRascunho, rascunho);
  // O link veio sem rascunho, mas ele pode ter sido salvo depois que a lista abriu.
  if (itens.length > 0 && doRascunho.length > 0) return { aviso: 'ha-rascunho' as const };
  return montarRelatorio(itens, [], null);
}
