#!/usr/bin/env bash
# Verlangt eine laufende Instanz (`supabase start`). Setzt die Datenbank zurück.
set -euo pipefail
eval "$(npx supabase status -o env | grep -E '^(API_URL|SERVICE_ROLE_KEY|DB_URL)=')"

fail() { echo "$1" >&2; exit 1; }
sql() { psql "$DB_URL" -v ON_ERROR_STOP=1 -Atc "$1"; }

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

email=sicherung@example.test
curl -sf -o /dev/null -X POST "$API_URL/auth/v1/admin/users" \
  -H "apikey: $SERVICE_ROLE_KEY" -H "Authorization: Bearer $SERVICE_ROLE_KEY" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$email\",\"email_confirm\":true}"
sql "insert into public.people (full_name, email, access) values ('Sicherungsprobe', '$email', 'mitwirkende')" >/dev/null
restored() {
  sql "select count(*) from public.people p join auth.users u on u.id = p.user_id where p.email = '$email' and p.full_name = 'Sicherungsprobe'"
}
[[ $(restored) == 1 ]] || fail 'Die Probe ließ sich nicht anlegen'

passphrase=$(openssl rand -hex 32)
SUPABASE_DB_URL=$DB_URL BACKUP_PASSPHRASE=$passphrase bash scripts/backup.sh "$work/out" >"$work/log" 2>&1 ||
  { cat "$work/log" >&2; fail 'Die Sicherung ist gescheitert'; }
! grep -qF -e "$passphrase" -e "$email" "$work/log" || fail 'Die Ausgabe enthält Geheimnisse oder Daten'

day=$(date -u +%F)
data=$work/out/planner-$day.sql.gpg
schema=$work/out/planner-$day-schema.sql.gpg
[[ $(ls "$work/out" | wc -l) -eq 2 && -s $data && -s $schema ]] || fail 'Es fehlen die zwei verschlüsselten Dateien'
! grep -qaF "$email" "$data" || fail 'Die Datensicherung ist unverschlüsselt'

decrypt() { gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 -d "$1" 3<<<"$passphrase"; }
decrypt "$schema" | grep -q 'public.*people' || fail 'Das Schema fehlt in der Sicherung'

npx supabase db reset --no-seed >"$work/reset.log" 2>&1 || { cat "$work/reset.log" >&2; fail 'Zurücksetzen gescheitert'; }
[[ $(restored) == 0 ]] || fail 'Die Datenbank wurde nicht geleert'

decrypt "$data" | psql "$DB_URL" -q --single-transaction -v ON_ERROR_STOP=1 >/dev/null
[[ $(restored) == 1 ]] || fail 'Die Probe fehlt nach der Wiederherstellung'
echo 'Sicherung und Wiederherstellung funktionieren'
