// Consultas do relatório. A API recusa URLs longas (HTTP 404): manter curtas.
export type Area = 'ME' | 'MP';

const DEPOSITOS: Record<Area, string> = { ME: "'01.12','01.13'", MP: "'01.14','01.15'" };

export function inteiro(valor: string): string {
  if (!/^\d{1,9}$/.test(valor)) throw new Error('Identificador inválido');
  return valor;
}

function contexto(area: Area, schema: string) {
  if (!Object.hasOwn(DEPOSITOS, area)) throw new Error('Área inválida');
  if (!/^\w+$/.test(schema)) throw new Error('Schema inválido');
  return {
    t: (tabela: string) => `"${schema}"."${tabela}"`,
    // Item pendente da área: decidido sempre pela linha da solicitação.
    pendente: `R."DocStatus"='O' AND L."LineStatus"='O' AND L."FromWhsCod" IN (${DEPOSITOS[area]})`,
  };
}

const RASCUNHO_VALIDO = `H."ObjType"='67' AND H."DocStatus"='O' AND H."CANCELED"='N' AND H."WddStatus"<>'N'`;

const juntarOp = (t: (n: string) => string) =>
  `LEFT JOIN ${t('WTQ21')} F ON F."DocEntry"=R."DocEntry" AND F."RefObjType"='202' ` +
  `LEFT JOIN ${t('OWOR')} O ON O."DocEntry"=F."RefDocEntr"`;

export function sqlSolicitacoes(area: Area, schema: string): string {
  const { t, pendente } = contexto(area, schema);
  return `SELECT DISTINCT R."DocEntry" AS SOLIC, R."DocNum" AS SOLIC_NUM, R."CreateDate" AS DATA,
 O."DocNum" AS OP, O."ProdName" AS PRODUTO, L."U_AGN_LoteOp" AS LOTE_OP
 FROM ${t('OWTQ')} R JOIN ${t('WTQ1')} L ON L."DocEntry"=R."DocEntry" ${juntarOp(t)}
 WHERE ${pendente}`;
}

const juntarRascunho = (t: (n: string) => string) =>
  `FROM ${t('ODRF')} H JOIN ${t('DRF1')} D ON D."DocEntry"=H."DocEntry" AND D."BaseType"=1250000001
 JOIN ${t('OWTQ')} R ON R."DocEntry"=D."BaseEntry"
 JOIN ${t('WTQ1')} L ON L."DocEntry"=D."BaseEntry" AND L."LineNum"=D."BaseLine"`;

export function sqlRascunhos(area: Area, schema: string, solicitacao?: string): string {
  const { t, pendente } = contexto(area, schema);
  return `SELECT DISTINCT R."DocEntry" AS SOLIC, H."DocEntry" AS RASC, H."DocNum" AS RASC_NUM,
 H."CreateDate" AS DATA, H."WddStatus" AS APROV
 ${juntarRascunho(t)}
 WHERE ${solicitacao === undefined ? '' : `R."DocEntry"=${inteiro(solicitacao)} AND `}${RASCUNHO_VALIDO} AND ${pendente}`;
}

export function sqlItens(solicitacao: string, area: Area, schema: string): string {
  const { t, pendente } = contexto(area, schema);
  return `SELECT L."LineNum" AS LINHA, L."ItemCode" AS ITEM, L."Dscription" AS DESCR,
 L."FromWhsCod" AS DEPOSITO, L."Quantity" AS QTD_OP, I."ManBtchNum" AS LOTE_CTRL, R."Comments" AS OBS,
 O."DocNum" AS OP, O."ProdName" AS PRODUTO, L."U_AGN_LoteOp" AS LOTE_OP, R."DocNum" AS SOLIC_NUM
 FROM ${t('OWTQ')} R JOIN ${t('WTQ1')} L ON L."DocEntry"=R."DocEntry"
 JOIN ${t('OITM')} I ON I."ItemCode"=L."ItemCode" ${juntarOp(t)}
 WHERE R."DocEntry"=${inteiro(solicitacao)} AND ${pendente}`;
}

export function sqlLotes(solicitacao: string, rascunho: string, area: Area, schema: string): string {
  const { t, pendente } = contexto(area, schema);
  return `SELECT D."BaseLine" AS LINHA, D."FromWhsCod" AS DEPOSITO, D."Quantity" AS QTD_LINHA,
 N."DistNumber" AS LOTE, N."ExpDate" AS VENC, N."Status" AS STATUS, B."Quantity" AS QTD_LOTE,
 H."DocNum" AS RASC_NUM, H."WddStatus" AS APROV
 ${juntarRascunho(t)}
 LEFT JOIN ${t('DRF16')} B ON B."AbsEntry"=H."DocEntry" AND B."LineNum"=D."LineNum" AND B."ObjId"='10000044'
 LEFT JOIN ${t('OBTN')} N ON N."AbsEntry"=B."ObjAbs"
 WHERE H."DocEntry"=${inteiro(rascunho)} AND R."DocEntry"=${inteiro(solicitacao)} AND ${RASCUNHO_VALIDO} AND ${pendente}`;
}
