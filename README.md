# Vereins-Planner TSV Pilgerzell

Browser-App für den Vorstand des TSV Pilgerzell: React und Vite im Frontend, Supabase (Datenbank, Anmeldung per Mail-Link, Edge Function) im Hintergrund.

Konzept: [docs/superpowers/specs/2026-12-02-vereins-planner-design.md](docs/superpowers/specs/2026-12-02-vereins-planner-design.md)

## Lokal entwickeln

Voraussetzungen: Node 26 (siehe `.nvmrc`). Eine lokale Supabase-Instanz braucht zusätzlich Docker.

```bash
npm ci
cp .env.example .env.local
```

In `.env.local` die Adresse und den öffentlichen Schlüssel eintragen:

- **Mit Docker:** `npx supabase start` ausführen. `npx supabase status` zeigt Adresse und Schlüssel der lokalen Instanz. Mails landen unter <http://127.0.0.1:54324>.
- **Ohne Docker:** die Werte des gehosteten Projekts eintragen (Dashboard, „Connect“). Die App arbeitet dann mit den echten Daten.

```bash
npm run dev
```

## Tests

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Die Tests der Edge Function brauchen [Deno](https://deno.com):

```bash
deno test supabase/functions
```

Die Tests der Datenbank, der Anmeldung und der Sicherung brauchen Docker. Sie laufen in GitHub Actions bei jedem Push auf `feat/**` und bei jedem Pull Request ([ci.yml](.github/workflows/ci.yml)). Mit Docker laufen sie auch lokal:

```bash
npx supabase start
npx supabase test db
bash supabase/tests/invite_person.sh
```

Die Skripte in `supabase/tests/` setzen eine frisch gestartete Instanz voraus. `backup.sh` setzt die Datenbank zurück.

## Einmalige Einrichtung

Geheimnisse gehören nur in Supabase, Cloudflare oder GitHub, nie ins Repository.

### 1. Datenbank

Das Supabase-Projekt liegt in Irland (`eu-west-1`).

```bash
npx supabase login
```

```bash
npx supabase link --project-ref <Projekt-Ref>
```

```bash
npm run db:push
```

Den ersten Vorstand anlegen:

1. Dashboard, Authentication, Users, „Add user“, „Create new user“: eigene E-Mail-Adresse eintragen und „Auto Confirm User“ ankreuzen.
2. Im SQL Editor ausführen, mit eigenem Namen und derselben Adresse:

```sql
insert into public.people (full_name, email, access)
values ('<Name>', '<E-Mail-Adresse>', 'vorstand');
```

### 2. Anwendung veröffentlichen

In Cloudflare unter „Workers & Pages“ ein **Pages**-Projekt anlegen und mit diesem GitHub-Repository verbinden. `public/_redirects` ist für Pages geschrieben.

| Einstellung | Wert |
|---|---|
| Production-Branch | `main` |
| Build-Befehl | `npm run build` |
| Ausgabeverzeichnis | `dist` |
| `VITE_SUPABASE_URL` | Projektadresse aus Supabase |
| `VITE_SUPABASE_ANON_KEY` | öffentlicher Schlüssel („publishable“ oder „anon“) |

Die Adresse, die Cloudflare vergibt, wird in den nächsten beiden Schritten gebraucht.

### 3. Anmeldung und Mailversand

Im Supabase-Dashboard unter Authentication:

- **Neue Registrierungen:** „Allow new users to sign up“ ausschalten.
- **URL Configuration:** Site URL ist die Adresse der App. Als Redirect URL `https://<Adresse>/auth/callback` eintragen.
- **SMTP:** eigenes SMTP mit dem 1&1-Postfach des Vereins. Host `smtp.ionos.de`, Port `465` (SSL/TLS), Benutzer ist die vollständige Mailadresse, Absender ist die Vereinsadresse, Absendername „TSV Pilgerzell Planner“. Aktuelle Werte stehen in der [IONOS-Hilfe](https://www.ionos.de/hilfe/e-mail/allgemeine-themen/serverinformationen-fuer-imap-pop3-und-smtp/).
- **Email Templates, „Magic Link“:** Betreff „Dein Anmeldelink für den TSV Pilgerzell Planner“, Inhalt aus [supabase/templates/magic_link.html](supabase/templates/magic_link.html). Dieselbe Mail dient als Einladung.
- **Rate Limits:** das Sendelimit des Postfachs im IONOS-Konto nachsehen und das Mail-Limit in Supabase darunter einstellen.

### 4. Einladungsfunktion

```bash
npx supabase secrets set APP_URL=https://<Adresse>
```

```bash
npx supabase functions deploy invite-person --use-api
```

Nach Änderungen an der Funktion den zweiten Befehl wiederholen.

### 5. Keep-alive und Sicherung

[keepalive.yml](.github/workflows/keepalive.yml) ruft das Projekt täglich auf, damit Supabase es nicht pausiert. [backup.yml](.github/workflows/backup.yml) sichert die Datenbank sonntags verschlüsselt nach Cloudflare R2. Dafür in R2 einen Bucket mit **EU-Jurisdiktion** und ein API-Token mit Schreibrecht auf diesen Bucket anlegen.

Secrets im GitHub-Repository unter Settings, „Secrets and variables“, Actions:

| Secret | Inhalt |
|---|---|
| `SUPABASE_URL` | Projektadresse |
| `SUPABASE_ANON_KEY` | öffentlicher Schlüssel |
| `SUPABASE_DB_URL` | Verbindungsadresse „Session pooler“ aus „Connect“, mit Datenbankpasswort (Sonderzeichen URL-kodiert). Die direkte Adresse ist von GitHub aus nicht erreichbar. |
| `BACKUP_PASSPHRASE` | lange Zufallsfolge, zusätzlich im Passwortmanager aufbewahren. Ohne sie ist keine Sicherung lesbar. |
| `R2_ACCESS_KEY_ID` | aus dem R2-API-Token |
| `R2_SECRET_ACCESS_KEY` | aus dem R2-API-Token |
| `R2_ENDPOINT` | `https://<Account-ID>.eu.r2.cloudflarestorage.com` |
| `R2_BUCKET` | Name des Buckets |

Danach beide Workflows einmal von Hand starten und prüfen, dass in R2 zwei Dateien liegen:

```bash
gh workflow run keepalive.yml
```

```bash
gh workflow run backup.yml
```

Beide Workflows laufen nur aus dem Standard-Branch. GitHub schaltet Zeitpläne in öffentlichen Repositorys nach 60 Tagen ohne Aktivität ab und kündigt das per Mail an. Dann den Workflow unter „Actions“ wieder einschalten.

## Sicherung wiederherstellen

Jede Sicherung besteht aus zwei Dateien:

- `planner-JJJJ-MM-TT.sql.gpg` enthält die Daten, auch die Anmeldekonten.
- `planner-JJJJ-MM-TT-schema.sql.gpg` enthält das Schema zum Nachsehen. Zur Wiederherstellung kommt das Schema aus den Migrationen, weil dem Export die Auslöser auf den Anmeldekonten fehlen.

Voraussetzungen: ein leeres Ziel, zum Beispiel ein neues Supabase-Projekt, sowie `gpg` und `psql`:

```bash
brew install gnupg libpq
```

```bash
export PATH="$(brew --prefix libpq)/bin:$PATH"
```

```bash
npx supabase link --project-ref <neue Projekt-Ref>
```

```bash
npm run db:push
```

`gpg` fragt nach der Passphrase:

```bash
gpg -d planner-JJJJ-MM-TT.sql.gpg | psql "<Verbindungsadresse>" --single-transaction -v ON_ERROR_STOP=1
```

Anschließend die Schritte 3 bis 5 für das neue Projekt wiederholen. Dass Sichern und Wiederherstellen zusammenpassen, prüft [supabase/tests/backup.sh](supabase/tests/backup.sh) in jedem CI-Lauf gegen eine lokale Instanz.
