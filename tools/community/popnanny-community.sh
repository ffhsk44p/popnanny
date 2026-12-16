#!/bin/bash
# Lager /data/popnanny/community/stats.json fra Umami. Kjøres av cron hvert 15. minutt. Leser bare, endrer ingenting i databasen.
set -euo pipefail
UT=/data/popnanny/community
SQL=/usr/local/share/popnanny-community.sql
PG=postgresql-rdrc34wczualirrchdszchsf
TMP=$(mktemp "$UT/.ny.XXXXXX"); trap 'rm -f "$TMP"' EXIT
docker exec -i "$PG" sh -c 'PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=20000" psql -qAtX -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$SQL" > "$TMP"
python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); assert isinstance(d["total"],int) and isinstance(d["groups"],list)' "$TMP"
chmod 644 "$TMP"; mv "$TMP" "$UT/stats.json"
