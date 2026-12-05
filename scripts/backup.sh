#!/usr/bin/env bash
# Schreibt Daten und Schema der Datenbank verschlüsselt in das angegebene Verzeichnis.
# Zur Wiederherstellung kommt das Schema aus den Migrationen, weil der Schema-Export die Auslöser auf auth.users auslässt.
set -euo pipefail
out=${1:?Zielverzeichnis fehlt}
: "${SUPABASE_DB_URL:?SUPABASE_DB_URL fehlt}"
: "${BACKUP_PASSPHRASE:?BACKUP_PASSPHRASE fehlt}"

plain=$(mktemp -d)
trap 'rm -rf "$plain"' EXIT

dump() { npx supabase db dump --remote="$SUPABASE_DB_URL" "$@"; }
encrypt() {
  gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 \
    --output "$2" "$1" 3<<<"$BACKUP_PASSPHRASE"
}

dump -f "$plain/schema.sql"
# in die beiden internen Tabellen des Speicherdienstes darf beim Wiederherstellen niemand schreiben
dump --data-only --use-copy -x storage.buckets_vectors -x storage.vector_indexes -f "$plain/data.sql"
# ohne Auslöser laden, sonst verändern sie die wiederhergestellten Zeilen
{ echo 'SET session_replication_role = replica;'; cat "$plain/data.sql"; } >"$plain/restore.sql"

mkdir -p "$out"
day=$(date -u +%F)
encrypt "$plain/restore.sql" "$out/planner-$day.sql.gpg"
encrypt "$plain/schema.sql" "$out/planner-$day-schema.sql.gpg"
