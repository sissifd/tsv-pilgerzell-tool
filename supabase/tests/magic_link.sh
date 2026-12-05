#!/usr/bin/env bash
# Läuft nach invite_person.sh: dort entsteht das Anmeldekonto des Testvorstands.
set -euo pipefail
eval "$(npx supabase status -o env | grep -E '^(API_URL|ANON_KEY)=')"
mailpit=http://127.0.0.1:54324
callback=http://localhost:5173/auth/callback

fail() { echo "$1" >&2; exit 1; }

curl -sf -o /dev/null -X POST "$API_URL/auth/v1/otp?redirect_to=$callback" \
  -H "apikey: $ANON_KEY" -H 'Content-Type: application/json' \
  -d '{"email":"vorstand@example.test","create_user":false}'

id=$(curl -sf "$mailpit/api/v1/search?query=to:vorstand@example.test" | jq -er '.messages[0].ID')
link=$(curl -sf "$mailpit/api/v1/message/$id" | jq -er '.HTML' | grep -o 'href="[^"]*"' | head -1 | sed -e 's/^href="//' -e 's/"$//' -e 's/&amp;/\&/g')

follow() { curl -s -o /dev/null -w '%{redirect_url}' "$link"; }

[[ $(follow) == "$callback#access_token="* ]] || fail 'Der Anmeldelink führt nicht mit Sitzung zum Callback'
second=$(follow)
[[ $second == "$callback"*error_code=otp_expired* ]] || fail 'Der benutzte Link meldet nicht otp_expired'
echo 'Anmeldung per Link funktioniert'
