#!/usr/bin/env bash
# Verlangt eine laufende Instanz (`supabase start`).
set -euo pipefail
eval "$(npx supabase status -o env | grep -E '^(API_URL|ANON_KEY|DB_URL)=')"

users() { psql "$DB_URL" -Atc 'select count(*) from auth.users'; }
before=$(users)

expect_refused() {
  local status
  status=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API_URL/auth/v1/$1" \
    -H "apikey: $ANON_KEY" -H 'Content-Type: application/json' -d "$2")
  if [[ $status != 4* ]]; then
    echo "$1 wurde nicht abgelehnt (HTTP $status)" >&2
    exit 1
  fi
}

expect_refused otp '{"email":"fremd@example.test","create_user":false}'
expect_refused otp '{"email":"fremd@example.test","create_user":true}'
expect_refused signup '{"email":"fremd@example.test","password":"nur-ein-test-1234"}'

[[ $(users) == "$before" ]] || { echo 'Es ist ein Konto entstanden' >&2; exit 1; }
echo 'Offene Registrierung ist abgeschaltet'
