-- A API recusa consultas longas (HTTP 404 acima de ~2 KB na URL): manter apelidos curtos.
SELECT
    T0."ProdName"          AS PRODUTO,
    T1."U_AGN_LoteOp"      AS LOTE_OP,
    T2."Comments"          AS OBS,
    T6."DraftEntry"        AS RASCUNHO,
    T1."ItemCode"          AS ITEM,
    T1."Dscription"        AS DESCR,
    T6."FromWhsCod"        AS DEPOSITO,
    T3."DistNumber"        AS LOTE,
    T3."ExpDate"           AS VENC,
    CASE T3."Status"
        WHEN 0 THEN 'Liberado'
        WHEN 1 THEN 'Não acessível'
        WHEN 2 THEN 'Bloqueado'
    END                    AS STATUS,
    COALESCE(B."Quantity", T6."Quantity") AS QTD,
    T1."Quantity"          AS QTD_OP
FROM {S}"OWTQ" T2
INNER JOIN {S}"WTQ1" T1
        ON T1."DocEntry" = T2."DocEntry"
LEFT JOIN {S}"WTQ21" RF
        ON RF."DocEntry"   = T2."DocEntry"
       AND RF."RefObjType" = '202'
LEFT JOIN {S}"OWOR" T0
        ON T0."DocEntry" = RF."RefDocEntr"
INNER JOIN (
        SELECT H."DocEntry" AS "DraftEntry", D."LineNum", D."BaseEntry", D."BaseLine",
               D."FromWhsCod", D."Quantity"
        FROM {S}"DRF1" D
        INNER JOIN {S}"ODRF" H
                ON H."DocEntry" = D."DocEntry"
        WHERE H."ObjType"   = '67'
          AND H."DocStatus" = 'O'
          AND H."CANCELED"  = 'N'
          AND D."BaseType"  = 1250000001
     ) T6
        ON T6."BaseEntry" = T1."DocEntry"
       AND T6."BaseLine"  = T1."LineNum"
LEFT JOIN {S}"DRF16" B
        ON B."AbsEntry" = T6."DraftEntry"
       AND B."LineNum"  = T6."LineNum"
       AND B."ObjId"    = '10000044'
LEFT JOIN {S}"OBTN" T3
        ON T3."AbsEntry" = B."ObjAbs"
WHERE T2."DocEntry" = :DocKey
  AND T2."DocStatus"  = 'O'   -- solicitação ainda aberta
  AND T1."LineStatus" = 'O'   -- item ainda não transferido
  AND T1."ItemCode" IS NOT NULL
  AND T6."FromWhsCod" IN ('01.12', '01.13')   -- ME; para MP: ('01.14', '01.15')
ORDER BY T1."ItemCode", T3."ExpDate"
