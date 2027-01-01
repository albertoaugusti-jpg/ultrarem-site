#!/bin/bash
# TEMPORANEO: copia ultrarem-trial-db (15 GB) in ultrarem-db (1 GB) e confronta i due. Si toglie a copia verificata.
# Scrive nei registri solo misure, conteggi e impronte, mai i dati.
set -eo pipefail
P=./pg/bin
ELENCO="select format('%I.%I', schemaname, tablename) from pg_tables where schemaname not in ('pg_catalog','information_schema') order by 1"
echo "DIMENSIONE VECCHIO: $($P/psql "$OLD_URL" -tAc 'select pg_size_pretty(pg_database_size(current_database()))')"
if [ -z "$($P/psql "$NEW_URL" -tAc "$ELENCO")" ]; then
  $P/pg_dump --no-owner --no-acl "$OLD_URL" > dump.sql
  $P/psql -v ON_ERROR_STOP=1 -q --single-transaction "$NEW_URL" -f dump.sql > /dev/null
  rm -f dump.sql
  echo "COPIA ESEGUITA"
else
  echo "NUOVO GIA PIENO: solo confronto"
fi
DIVERSE=0
for T in $($P/psql "$OLD_URL" -tAc "$ELENCO"); do
  Q="select count(*)||' righe '||coalesce(md5(string_agg(md5(t::text), '' order by md5(t::text))), '-') from $T t"
  A=$($P/psql "$OLD_URL" -tAc "$Q"); B=$($P/psql "$NEW_URL" -tAc "$Q" || echo MANCA)
  if [ "$A" = "$B" ]; then echo "UGUALE $T $A"; else echo "DIVERSA $T vecchio=$A nuovo=$B"; DIVERSE=1; fi
done
echo "DIMENSIONE NUOVO: $($P/psql "$NEW_URL" -tAc 'select pg_size_pretty(pg_database_size(current_database()))')"
[ "$DIVERSE" = 0 ] && echo "TUTTO UGUALE" || echo "CI SONO DIFFERENZE"
