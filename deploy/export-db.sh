#!/bin/bash
# Use a dedicated read-only libpq service with verified TLS. Run on encrypted storage.
set -euo pipefail
umask 077
export PGSERVICE=${PGSERVICE:?Set a read-only source service}
export PGOPTIONS="-c default_transaction_read_only=on"
mkdir "$1"
cd "$1"
pg_dump -Fc -n public -n auth -n storage --no-owner --lock-wait-timeout=5s -f source.dump
pg_restore -l source.dump > inventory.txt
psql -X -v ON_ERROR_STOP=1 > parity.txt <<'SQL'
select schemaname,tablename,policyname,roles,cmd,qual,with_check from pg_policies where schemaname in ('public','storage') order by 1,2,3;
select relname,relrowsecurity,relforcerowsecurity from pg_class where relnamespace='public'::regnamespace and relkind='r' order by 1;
select extname,extversion from pg_extension order by 1;
select format('select %L,count(*) from %I.%I;',schemaname||'.'||tablename,schemaname,tablename) from pg_tables where schemaname in ('public','auth','storage') order by schemaname,tablename
\gexec
SQL
sha256sum source.dump inventory.txt parity.txt > SHA256SUMS
