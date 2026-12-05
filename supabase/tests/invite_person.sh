#!/usr/bin/env bash
# Verlangt eine laufende Instanz (`supabase start`) mit den Daten aus seed.sql.
set -euo pipefail
eval "$(npx supabase status -o env | grep -E '^(API_URL|ANON_KEY|SERVICE_ROLE_KEY|DB_URL)=')"
mailpit=http://127.0.0.1:54324

fail() { echo "$1" >&2; exit 1; }
sql() { psql "$DB_URL" -Atc "$1"; }

password=$(openssl rand -hex 16)
curl -sf -o /dev/null -X POST "$API_URL/auth/v1/admin/users" \
  -H "apikey: $SERVICE_ROLE_KEY" -H "Authorization: Bearer $SERVICE_ROLE_KEY" -H 'Content-Type: application/json' \
  -d "{\"email\":\"vorstand@example.test\",\"password\":\"$password\",\"email_confirm\":true}"
jwt=$(curl -sf -X POST "$API_URL/auth/v1/token?grant_type=password" \
  -H "apikey: $ANON_KEY" -H 'Content-Type: application/json' \
  -d "{\"email\":\"vorstand@example.test\",\"password\":\"$password\"}" | jq -er .access_token)

expect() {
  local status
  status=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API_URL/functions/v1/invite-person" \
    -H "apikey: $ANON_KEY" -H "Authorization: Bearer $2" -H 'Content-Type: application/json' -d "$3")
  [[ $status == "$1" ]] || fail "Erwartet HTTP $1, bekommen $status"
}

invitation='{"fullName":"Neue Person","email":" Neu@Example.test ","access":"mitwirkende"}'
expect 403 "$ANON_KEY" "$invitation"
expect 201 "$jwt" "$invitation"
expect 409 "$jwt" "$invitation"

[[ $(sql "select count(*) from public.people where email = 'neu@example.test' and user_id is not null") == 1 ]] ||
  fail 'Die eingeladene Person ist nicht verknüpft'
[[ $(curl -sf "$mailpit/api/v1/search?query=to:neu@example.test" | jq -r '.messages[0].Subject') == 'Einladung zum TSV Pilgerzell Planner' ]] ||
  fail 'Die Einladungsmail fehlt'
echo 'Einladen funktioniert'
