# Vereins-Planner, Stufe 1: Fundament – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein lauffähiger, installierbarer Planner, in den sich eingeladene Personen per E-Mail-Link anmelden. Der Vorstand verwaltet darin Personen und Zugänge und sieht ein Dashboard-Gerüst im abgenommenen Design.

**Architecture:** React-SPA (Vite, TypeScript, Tailwind v4, shadcn/ui) spricht direkt mit Supabase. Rechte werden ausschließlich per Row Level Security in Postgres durchgesetzt. Alles, was den Service-Role-Schlüssel braucht (Einladen), läuft in einer Edge Function. GitHub Actions übernehmen CI, den täglichen Keep-alive-Aufruf und das wöchentliche verschlüsselte Backup. Cloudflare Pages hostet die App.

**Tech Stack:** Node 26 (LTS), Vite 8.3.8, React 19.3.1, TypeScript 7.0.2, Tailwind CSS 4.3.5 (`@tailwindcss/vite` 4.3.5), shadcn/ui (CLI), react-router 8.5.1, @supabase/supabase-js 2.119.0, Supabase CLI 3.2.0 (lokal mit Docker), Vitest 5.1.0, @testing-library/react 16.3.3, @testing-library/jest-dom 7.0.1, @testing-library/user-event 14.6.12, jsdom 31.0.1, vite-plugin-pwa 2.0.0, @phosphor-icons/react 2.1.10, @fontsource/geist 5.3.0, @fontsource-variable/bricolage-grotesque 5.3.0, Deno (für Edge-Function-Tests), pgTAP über `supabase test db`.

**Spec:** `docs/superpowers/specs/2026-12-02-vereins-planner-design.md` (Abschnitte 3, 4, 6, 7 „Dashboard“ und „Personen“, 8 Stufe 1, 9). Visuelle Vorlage: `docs/design/canvas/` (Artboards `Login`, `Main`, `Mitwirkende`, `Personen`, `Mobil`, `Sidebar`) und `docs/design/tokens.css`.

## Global Constraints

- Versionen exakt wie im Tech Stack pinnen (`npm install --save-exact`), `package-lock.json` committen. Jede Version ist mindestens zwei Wochen alt (Stand 2.12.2026); vor einem Update dieselbe Regel anwenden.
- `.nvmrc` mit `26`.
- Supabase-Region Frankfurt (`eu-central-1`). Keine Daten und keine Aufrufe außerhalb der EU.
- Geheimnisse nur in Umgebungsvariablen, Supabase-Secrets oder GitHub-Secrets. Im Frontend nur `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY`. Keine E-Mail-Adressen, Tokens oder Schlüssel in Logs.
- Oberfläche auf Deutsch, normale deutsche Groß-/Kleinschreibung (keine englische Title-Case-Regel). Keine Großbuchstaben-Labels, keine „→“-Pfeile, keine „·“-Trenner, keine Gedankenstriche als Gestaltungselement.
- Design: Tokens, Schriften, Rundungen, Doppelrand, Knöpfe, Navigation und Bewegung exakt nach Spec Abschnitt 9 und `docs/design/tokens.css`. Icons nur aus `@phosphor-icons/react` mit `weight="light"`. Schriften selbst gehostet über Fontsource, nicht über Google Fonts.
- Web Interface Guidelines aus Spec Abschnitt 9: Sprunglink, sichtbarer Fokus (3 px, `--focus`), Klickflächen ≥ 44 px, Labels an allen Feldern, `name` + `autocomplete`, Platzhalter enden auf „…“, E-Mail-Felder `spellcheck={false}`, `prefers-reduced-motion` respektieren, nur `transform`/`opacity` animieren, kein `transition: all`.
- Datum/Zahl immer über `Intl` (`de-DE`, Zeitzone `Europe/Berlin`).
- Keine `any`-Casts, keine deaktivierten Lint-Regeln. ESLint, `tsc --noEmit`, Vitest und `supabase test db` müssen grün sein.
- Commit-Betreff im Imperativ, ≤ 72 Zeichen. Arbeit auf Feature-Branches, nie direkt auf `main`.

## Review Focus

1. **E-Mail mit anderer Schreibweise oder Leerzeichen** („ Max.Muster@Verein.DE “): Einladung, Anmeldung und Verknüpfung finden dieselbe Person. Tests: Task 2 (`citext` + Trim), Task 3 (Verknüpfung), Task 4 (Normalisierung im Einladen).
2. **Letzter Vorstand entzieht sich selbst den Zugang oder löscht sich:** Das darf nicht gehen, sonst ist der Planner verwaist. Tests: Task 2 (Trigger), Task 7 (Fehlermeldung in der Oberfläche).
3. **Unbekannte oder nicht freigeschaltete Adresse fordert einen Anmeldelink an:** Es entsteht kein Konto. Die Antwort verrät nicht, ob die Adresse existiert. Tests: Task 3 (Signups aus), Task 5 (neutrale Meldung).
4. **Abgelaufener oder schon benutzter Anmeldelink:** Die Seite erklärt, was passiert ist, und bietet „Neuen Link anfordern“ an, statt leer oder kaputt zu wirken. Test: Task 5.
5. **Doppelte Person mit derselben E-Mail:** Die Oberfläche zeigt „Diese E-Mail-Adresse ist schon vergeben.“ statt eines Datenbankfehlers. Tests: Task 2 (Unique), Task 7 (Meldung).

---

## Dateistruktur

```
Vereins Planner/
  .nvmrc, package.json, vite.config.ts, tsconfig*.json, eslint.config.js, components.json, index.html
  .github/workflows/ci.yml, keepalive.yml, backup.yml
  public/icons/ (PWA-Icons), public/_redirects (SPA-Fallback für Cloudflare Pages)
  src/
    main.tsx, App.tsx, routes.tsx
    styles/tokens.css            Tokens aus docs/design/tokens.css als Tailwind-@theme + Dunkelmodus
    styles/base.css             globale Regeln (Fokus, Sprunglink, Motion, Formulare)
    lib/supabase.ts             Supabase-Client
    lib/format.ts               Intl-Formatierer
    lib/types.ts                AccessLevel, Person
    auth/AuthProvider.tsx       Session + eigene Person
    auth/RequireAccess.tsx      Routen-Schutz nach Zugangsart
    auth/LoginPage.tsx, AuthCallbackPage.tsx
    layout/AppShell.tsx, Sidebar.tsx, Dock.tsx, SkipLink.tsx
    ui/ (shadcn: button, input, label, select) + ui/Cta.tsx, ui/Panel.tsx, ui/EmptyState.tsx
    dashboard/DashboardPage.tsx
    people/PeoplePage.tsx, InviteForm.tsx, peopleApi.ts
    test/setup.ts
  supabase/
    config.toml
    migrations/20261202000100_people.sql, 20261202000200_auth_link.sql
    functions/invite-person/index.ts, handler.ts, handler_test.ts
    tests/people_test.sql, auth_link_test.sql
    seed.sql
  README.md                     Einrichtung, lokale Entwicklung, Betrieb
```

---

### Task 1: Projektgerüst mit Design-Grundlage

**Files:**
- Create: `.nvmrc`, `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`, `components.json`, `index.html`, `.gitignore`, `.env.example`
- Create: `src/main.tsx`, `src/App.tsx`, `src/styles/tokens.css`, `src/styles/base.css`, `src/lib/format.ts`, `src/test/setup.ts`
- Create: `src/ui/button.tsx`, `src/ui/input.tsx`, `src/ui/label.tsx`, `src/ui/select.tsx` (über shadcn-CLI), `src/ui/Cta.tsx`, `src/ui/Panel.tsx`, `src/ui/EmptyState.tsx`
- Test: `src/lib/format.test.ts`, `src/ui/Cta.test.tsx`

**Interfaces:**
- Produces: `formatDate(d: Date | string): string` → z. B. `"Sa 5.12."`; `formatLongDate(d: Date | string): string` → `"Mittwoch, 2. Dezember"`; `<Cta href? | onClick? icon="plus"|"arrow">Label</Cta>`; `<Panel tone="surface"|"navy">`; `<EmptyState title text action?>`. Tailwind-Farben `bg-surface`, `text-heading`, `bg-accent`, `text-accent-text`, `bg-navy`, `bg-nav` usw. aus den Tokens.

- [ ] **Step 1:** Vite-React-TS-Projekt im Repo-Root anlegen, Abhängigkeiten mit `--save-exact` in den Versionen aus dem Tech Stack installieren, `.nvmrc` = `26`, `.gitignore` mit `node_modules`, `dist`, `.env*` außer `.env.example`. shadcn initialisieren (`components.json` mit Alias `@/ui`) und `button input label select` hinzufügen; die Komponenten auf die Tokens umstellen (Radius: Felder 12 px, Knöpfe Pille).
- [ ] **Step 2:** `src/styles/tokens.css`: alle Variablen aus `docs/design/tokens.css` übernehmen und per `@theme inline` als Tailwind-Farben, Schriften (`--font-display`, `--font-text`), Radien (`--radius-card: 22px`, `--radius-inner: 14px`), Schatten (`--shadow-bezel`, `--shadow-bezel-sm`) und `--ease-spring: cubic-bezier(.32,.72,0,1)` freigeben. Dunkelmodus über `prefers-color-scheme` und `[data-theme]` wie in der Vorlage. Schriften per Fontsource importieren (Geist 400/500/600, Bricolage Grotesque variabel). `src/styles/base.css`: die globalen Regeln aus `docs/design/tokens.css` (Fokus, `.skip`, Tap-Highlight, `touch-action`, Einblende-Animation unter `prefers-reduced-motion: no-preference`, `tabular-nums`, `text-wrap: balance` für h1–h3). `index.html`: `lang="de"`, `<meta name="color-scheme" content="light dark">`, zwei `theme-color`-Metas (`#EEF0F3` hell, `#0E131C` dunkel), Viewport ohne `maximum-scale`.
- [ ] **Step 3: Failing tests schreiben**

```ts
// src/lib/format.test.ts
it('formatiert kurze Termine', () => expect(formatDate('2026-12-05T14:30:00+01:00')).toBe('Sa 5.12.'))
it('formatiert den Tageskopf', () => expect(formatLongDate('2026-12-02T18:00:00+01:00')).toBe('Mittwoch, 2. Dezember'))
it('rechnet in Berliner Zeit', () => expect(formatDate('2026-12-05T23:30:00Z')).toBe('So 6.12.'))
```
```tsx
// src/ui/Cta.test.tsx
it('rendert Link mit Icon im eigenen Kreis', () => {
  render(<MemoryRouter><Cta href="/personen" icon="plus">Person einladen</Cta></MemoryRouter>)
  const link = screen.getByRole('link', { name: 'Person einladen' })
  expect(link).toHaveAttribute('href', '/personen')
  expect(link.querySelector('[data-cta-icon]')).toHaveAttribute('aria-hidden', 'true')
})
```
- [ ] **Step 4:** `npx vitest run` → FAIL (Funktionen fehlen).
- [ ] **Step 5:** `src/lib/format.ts` mit `Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', ... })`; „Sa“ ohne Punkt (Wochentag `short` liefert „Sa.“, Punkt entfernen). `Cta`, `Panel` (Doppelrand über `shadow-bezel`, Radius 22 px, Variante `navy` für Spielplan-Kacheln), `EmptyState` (Titel, ein Satz, optional eine Aktion). Vitest mit jsdom und `src/test/setup.ts` (jest-dom).
- [ ] **Step 6:** `npx vitest run && npx tsc --noEmit -p tsconfig.app.json && npx eslint .` → alles grün.
- [ ] **Step 7: Commit** `git commit -m "Set up app scaffold with design tokens"`

### Task 2: Datenmodell Personen und Zugänge mit RLS

**Files:**
- Create: `supabase/config.toml` (über `supabase init`), `supabase/migrations/20261202000100_people.sql`, `supabase/seed.sql`
- Test: `supabase/tests/people_test.sql`

**Interfaces:**
- Produces (SQL):
  - `create extension citext;`
  - `type public.access_level as enum ('vorstand','mitwirkende','aufgaben','ohne_zugang')`
  - `table public.people (id uuid pk default gen_random_uuid(), user_id uuid unique references auth.users on delete set null, full_name text not null check (length(trim(full_name)) between 1 and 120), email citext unique, access public.access_level not null, created_at timestamptz not null default now(), created_by uuid references public.people)`
  - Check: `access = 'ohne_zugang' or email is not null`; E-Mail wird vor dem Speichern getrimmt (Trigger `people_normalize`).
  - `function public.current_person_id() returns uuid` und `function public.is_vorstand() returns boolean` (beide `security definer`, `stable`, `search_path = ''`).
  - Trigger `people_keep_one_vorstand`: verhindert Update/Delete, das den letzten Vorstand entfernt. Fehlermeldung exakt `'Mindestens eine Person muss im Vorstand bleiben.'`, SQLSTATE `P0001`.
  - RLS: Vorstand `select/insert/update/delete` auf alle Zeilen; alle anderen nur `select` auf die eigene Zeile (`user_id = auth.uid()`). `anon`: nichts.
- `seed.sql` (nur lokal): ein Vorstand „Christian“ mit `[E-Mail]`-Platzhalter `vorstand@example.test`, ein Aufgaben-Zugang `platzwart@example.test`, eine Person ohne Zugang „[Platzwart]“ ohne E-Mail.

- [ ] **Step 1:** `supabase init`, lokale Instanz mit `supabase start`.
- [ ] **Step 2: Failing pgTAP-Tests** in `supabase/tests/people_test.sql` (je Test als Rolle `authenticated` mit gesetztem `request.jwt.claims`):
  - Vorstand sieht alle Personen (`results_eq` Anzahl = Seed-Anzahl).
  - Aufgaben-Zugang sieht genau seine eigene Zeile; `insert` schlägt mit `42501` fehl.
  - `anon` sieht 0 Zeilen.
  - Insert `access='mitwirkende'` ohne E-Mail → `23514`; `access='ohne_zugang'` ohne E-Mail → ok.
  - Insert `' Max.Muster@Verein.DE '` und danach `'max.muster@verein.de'` → zweiter Insert `23505`; gespeicherter Wert hat keine Leerzeichen.
  - Einzigen Vorstand auf `mitwirkende` setzen → `throws_ok(..., 'P0001', 'Mindestens eine Person muss im Vorstand bleiben.')`; Löschen ebenso; mit zweitem Vorstand → ok.
- [ ] **Step 3:** `supabase test db` → FAIL.
- [ ] **Step 4:** Migration `20261202000100_people.sql` gemäß Interfaces schreiben, `seed.sql` füllen.
- [ ] **Step 5:** `supabase db reset && supabase test db` → PASS.
- [ ] **Step 6: Commit** `git commit -m "Add people table with access levels and RLS"`

### Task 3: Anmeldung an Personen koppeln

**Files:**
- Create: `supabase/migrations/20261202000200_auth_link.sql`
- Modify: `supabase/config.toml` (Auth-Abschnitt)
- Test: `supabase/tests/auth_link_test.sql`

**Interfaces:**
- Consumes: `public.people`, `public.access_level` aus Task 2.
- Produces: Trigger `on_auth_user_created` auf `auth.users` → `public.link_person_to_user()` setzt `people.user_id` für die Person mit gleicher E-Mail (citext). `function public.ping() returns boolean` (`security invoker`, `select true`), ausführbar für `anon` – nur für den Keep-alive.
- `config.toml`: `[auth] enable_signup = false`, `site_url` = lokale Vite-URL, `additional_redirect_urls` enthält `/auth/callback`; `[auth.email] enable_confirmations = false`; Magic-Link-Gültigkeit 1 h (`otp_expiry = 3600`). Mailvorlagen für Einladung und Magic Link auf Deutsch, Absendername „TSV Pilgerzell Planner“, Text ohne Inhalte außer Link und Hinweis „Falls du das nicht angefordert hast, ignoriere diese Mail.“

- [ ] **Step 1: Failing pgTAP-Tests:**
  - Insert in `auth.users` mit `email = 'Vorstand@Example.test'` → Seed-Person `vorstand@example.test` hat danach `user_id` = neue ID.
  - Neuer Auth-User ohne passende Person → keine Person verändert, kein Fehler.
  - Person mit `access='ohne_zugang'` und E-Mail → wird nicht verknüpft (`user_id` bleibt null).
  - `select public.ping()` als `anon` → `true`; `select * from public.people` als `anon` → 0 Zeilen.
- [ ] **Step 2:** `supabase test db` → FAIL.
- [ ] **Step 3:** Migration und `config.toml` gemäß Interfaces.
- [ ] **Step 4:** `supabase db reset && supabase test db` → PASS. Zusätzlich manuell: `curl` gegen `/auth/v1/otp` mit unbekannter Adresse und `create_user: false` liefert Fehler, `auth.users` bleibt leer.
- [ ] **Step 5: Commit** `git commit -m "Link auth users to people and disable open signup"`

### Task 4: Edge Function „invite-person“

**Files:**
- Create: `supabase/functions/invite-person/handler.ts`, `supabase/functions/invite-person/index.ts`
- Test: `supabase/functions/invite-person/handler_test.ts`

**Interfaces:**
- Consumes: `public.people`, `public.is_vorstand()`.
- Produces: `POST /functions/v1/invite-person` mit Body `{ fullName: string, email: string, access: 'vorstand'|'mitwirkende'|'aufgaben' }`, Header `Authorization: Bearer <user-jwt>`. Antworten: `201 { personId }`, `400 { error: 'invalid_input', fields: string[] }`, `403 { error: 'forbidden' }`, `409 { error: 'email_taken' }`, `502 { error: 'mail_failed' }`.
- `handler.ts` exportiert `createHandler(deps: { isVorstand(jwt: string): Promise<boolean>; insertPerson(p: NewPerson): Promise<{ id: string } | 'email_taken'>; sendInvite(email: string, redirectTo: string): Promise<void>; deletePerson(id: string): Promise<void>; redirectTo: string }): (req: Request) => Promise<Response>`. `index.ts` verdrahtet die echten Abhängigkeiten (Service-Role-Client aus `SUPABASE_SERVICE_ROLE_KEY`, `auth.admin.inviteUserByEmail`). Personen ohne Zugang legt die App direkt per Insert an, nicht über diese Funktion.

- [ ] **Step 1: Failing Deno-Tests** (Abhängigkeiten als Fakes):
  - Kein Vorstand → 403, `insertPerson` nicht aufgerufen.
  - `email: '  Max@Verein.DE '` → `insertPerson` erhält `max@verein.de`, `sendInvite` mit derselben Adresse, Antwort 201.
  - `access: 'ohne_zugang'` → 400 mit `fields: ['access']`; leerer Name → 400 mit `fields: ['fullName']`; `email: 'kein-at'` → 400 mit `fields: ['email']`.
  - `insertPerson` liefert `'email_taken'` → 409.
  - `sendInvite` wirft → Person wird per `deletePerson` zurückgenommen, Antwort 502; Fehlertext ohne E-Mail-Adresse.
- [ ] **Step 2:** `deno test supabase/functions/invite-person` → FAIL.
- [ ] **Step 3:** `handler.ts` und `index.ts` implementieren; Logging nur mit Status und Person-ID, nie mit E-Mail.
- [ ] **Step 4:** `deno test supabase/functions/invite-person` → PASS; lokal `supabase functions serve` und einmal mit Vorstand-JWT aufrufen → Mail erscheint in Inbucket/Mailpit der lokalen Supabase.
- [ ] **Step 5: Commit** `git commit -m "Add invite-person edge function"`

### Task 5: Anmeldung im Frontend

**Files:**
- Create: `src/lib/supabase.ts`, `src/lib/types.ts`, `src/auth/AuthProvider.tsx`, `src/auth/RequireAccess.tsx`, `src/auth/LoginPage.tsx`, `src/auth/AuthCallbackPage.tsx`, `src/routes.tsx`
- Modify: `src/App.tsx`
- Test: `src/auth/LoginPage.test.tsx`, `src/auth/RequireAccess.test.tsx`, `src/auth/AuthCallbackPage.test.tsx`

**Interfaces:**
- Consumes: `public.people` (Select eigene Zeile), Supabase Auth.
- Produces: `type AccessLevel = 'vorstand' | 'mitwirkende' | 'aufgaben' | 'ohne_zugang'`; `type Person = { id: string; fullName: string; email: string | null; access: AccessLevel }`; `useAuth(): { status: 'loading' | 'signed-out' | 'signed-in'; person: Person | null; signOut(): Promise<void> }`; `<RequireAccess allow={AccessLevel[]}>`. Routen: `/anmelden`, `/auth/callback`, `/` (Dashboard), `/personen` (nur Vorstand). Angemeldet ohne passende Person → Seite „Kein Zugang“ mit Abmelden.
- Login-Seite nach Artboard `Login`: geteiltes Layout, Feld „E-Mail-Adresse“ (`type="email"`, `name="email"`, `autoComplete="email"`, `inputMode="email"`, `spellCheck={false}`, Platzhalter „z. B. name@beispiel.de…“), Knopf „Anmeldelink senden“ als `Cta`.

- [ ] **Step 1: Failing Tests** (Supabase-Client über eigenes Modul gemockt):
  - Absenden ruft `signInWithOtp({ email: 'max@verein.de', options: { shouldCreateUser: false, emailRedirectTo: <origin>/auth/callback } })` mit getrimmter Adresse auf; Knopf zeigt währenddessen „Wird gesendet…“ und ist deaktiviert.
  - Erfolg **und** Fehler „Signups not allowed“ zeigen dieselbe Meldung: „Wenn diese Adresse freigeschaltet ist, kommt gleich eine Mail mit deinem Anmeldelink.“ (`role="status"`).
  - Leeres Feld oder ungültige Adresse → Inline-Fehler „Bitte gib eine gültige E-Mail-Adresse ein.“, Fokus springt ins Feld, kein Aufruf.
  - Netzwerkfehler → „Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.“
  - Callback mit `error_code=otp_expired` in der URL → Text „Dieser Anmeldelink ist abgelaufen oder wurde schon benutzt.“ und Link „Neuen Link anfordern“ nach `/anmelden`.
  - `RequireAccess allow={['vorstand']}`: abgemeldet → Redirect `/anmelden`; `aufgaben` → Seite „Kein Zugriff auf diesen Bereich.“; `vorstand` → Inhalt.
- [ ] **Step 2:** `npx vitest run src/auth` → FAIL.
- [ ] **Step 3:** Implementieren. `supabase.ts` liest nur `import.meta.env.VITE_SUPABASE_URL/ANON_KEY` und wirft beim Start eine klare Meldung, wenn sie fehlen.
- [ ] **Step 4:** `npx vitest run src/auth` → PASS; manuell gegen lokale Supabase: Seed-Vorstand meldet sich über Mailpit-Link an.
- [ ] **Step 5: Commit** `git commit -m "Add magic link sign-in and route guards"`

### Task 6: App-Rahmen und Dashboard-Gerüst

**Files:**
- Create: `src/layout/AppShell.tsx`, `src/layout/Sidebar.tsx`, `src/layout/Dock.tsx`, `src/layout/SkipLink.tsx`, `src/dashboard/DashboardPage.tsx`
- Test: `src/layout/AppShell.test.tsx`, `src/dashboard/DashboardPage.test.tsx`

**Interfaces:**
- Consumes: `useAuth()`, `formatLongDate`, `Panel`, `EmptyState`, `Cta`.
- Produces: `<AppShell>` mit Sprunglink „Zum Inhalt springen“ → `<main id="inhalt">`. Ab 1024 px schwebende Seitenleiste nach Artboard `Sidebar` (Einträge Übersicht, Aufgaben, Termine, Spielplan, Einkauf, Sitzungen, Assistent, Personen; Icons `House, CheckSquare, CalendarBlank, SoccerBall, ShoppingCart, FileText, ChatCircleText, UsersThree`, `weight="light"`), darunter schwebende Dock-Leiste nach Artboard `Mobil` mit Übersicht, Aufgaben, Termine, Einkauf, Assistent. Einträge, deren Stufe noch nicht gebaut ist, führen auf eine `EmptyState`-Seite „Kommt bald“. „Personen“ nur für Vorstand sichtbar. Aktiver Eintrag mit `aria-current="page"`.
- Dashboard nach Artboard `Main`: Kopf mit `formatLongDate(heute)` und Begrüßung „Guten Morgen/Tag/Abend, {Vorname}“ (bis 11 Uhr / bis 18 Uhr / danach, Berliner Zeit); Kacheln „Nächste Spiele“ (navy), „Anstehende Events“, „Meine Aufgaben“, „Einkaufslisten“, „Letzte Sitzung“, „Offene Punkte“ – in Stufe 1 jeweils mit `EmptyState` und einem Satz, was hier künftig erscheint. Für Mitwirkende und Aufgaben-Zugang nur die Kachel „Meine Aufgaben“ (vgl. Artboard `Mitwirkende`).

- [ ] **Step 1: Failing Tests:**
  - Erster fokussierbarer Link ist „Zum Inhalt springen“ mit `href="#inhalt"`.
  - Vorstand sieht Navigationseintrag „Personen“, Aufgaben-Zugang nicht.
  - Begrüßung bei fester Uhrzeit `2026-12-02T19:00:00+01:00` (über `vi.setSystemTime`) → „Guten Abend, Christian“ und Kopf „Mittwoch, 2. Dezember“.
  - Vorstand sieht sechs Kacheln-Überschriften; Aufgaben-Zugang nur „Meine Aufgaben“.
- [ ] **Step 2:** `npx vitest run src/layout src/dashboard` → FAIL.
- [ ] **Step 3:** Implementieren; Einblende-Animation nur über `base.css`.
- [ ] **Step 4:** Tests PASS; manuell im Browser bei 1280 px, 768 px und 390 px, hell und dunkel, mit dem Canvas vergleichen; Tastatur-Durchlauf zeigt überall den Fokus-Rahmen.
- [ ] **Step 5: Commit** `git commit -m "Add app shell and dashboard skeleton"`

### Task 7: Personen und Einladungen

**Files:**
- Create: `src/people/peopleApi.ts`, `src/people/PeoplePage.tsx`, `src/people/InviteForm.tsx`
- Test: `src/people/PeoplePage.test.tsx`, `src/people/InviteForm.test.tsx`

**Interfaces:**
- Consumes: `invite-person` (Task 4), `public.people` (Task 2), `Person`, `AccessLevel`.
- Produces: `listPeople(): Promise<Person[]>` (sortiert nach Zugangsart, dann Name), `invitePerson(input: { fullName: string; email: string; access: Exclude<AccessLevel,'ohne_zugang'> }): Promise<InviteResult>`, `addPersonWithoutAccess(fullName: string): Promise<Person>`, `changeAccess(id: string, access: AccessLevel): Promise<ChangeResult>`, `removePerson(id: string): Promise<ChangeResult>`; `type InviteResult = { ok: true } | { ok: false; reason: 'email_taken' | 'invalid_input' | 'forbidden' | 'mail_failed' | 'network' }`, `type ChangeResult = { ok: true } | { ok: false; reason: 'last_vorstand' | 'email_required' | 'network' }`.
- Seite nach Artboard `Personen`: Liste mit Name, Zugangsart (Vorstand, Mitwirkende, Aufgaben-Zugang, Ohne Zugang) und E-Mail; Formular „Person einladen“ mit Name (`autoComplete="off"`), E-Mail (bei „Ohne Zugang“ ausgeblendet) und Auswahl der Zugangsart; Entfernen nur mit Bestätigungsdialog „{Name} entfernen? Die Person verliert ihren Zugang.“

- [ ] **Step 1: Failing Tests** (`peopleApi` gemockt):
  - Liste zeigt Seed-Personen mit deutschen Zugangsbezeichnungen.
  - Einladen mit Zugangsart „Aufgaben-Zugang“ ruft `invitePerson` mit `access: 'aufgaben'`; Erfolg → Meldung „Einladung an {Name} ist unterwegs.“ (`role="status"`), Formular leert sich.
  - Zugangsart „Ohne Zugang“ blendet das E-Mail-Feld aus und ruft `addPersonWithoutAccess`.
  - `email_taken` → Inline-Fehler am Feld „Diese E-Mail-Adresse ist schon vergeben.“
  - `mail_failed` → „Die Einladung konnte nicht verschickt werden. Versuch es später noch einmal.“
  - `changeAccess` liefert `last_vorstand` → „Mindestens eine Person muss im Vorstand bleiben.“
  - Entfernen ohne Bestätigung ruft `removePerson` nicht auf.
- [ ] **Step 2:** `npx vitest run src/people` → FAIL.
- [ ] **Step 3:** Implementieren; `peopleApi` bildet SQLSTATE `P0001` auf `last_vorstand`, `23514` auf `email_required`, HTTP-Status der Funktion auf `InviteResult` ab.
- [ ] **Step 4:** Tests PASS; manuell lokal: Aufgaben-Zugang einladen, Mail in Mailpit öffnen, Anmeldung zeigt nur „Meine Aufgaben“.
- [ ] **Step 5: Commit** `git commit -m "Add people management and invitations"`

### Task 8: Installierbare App (PWA)

**Files:**
- Modify: `vite.config.ts`
- Create: `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `public/icons/apple-touch-icon.png`, `public/_redirects`
- Test: `src/pwa.test.ts`

**Interfaces:**
- Produces: Web-App-Manifest mit `name: "TSV Pilgerzell Planner"`, `short_name: "Planner"`, `lang: "de"`, `start_url: "/"`, `display: "standalone"`, `background_color: "#EEF0F3"`, `theme_color: "#1A2C4E"`, Icons aus `public/icons`. Service Worker per `vite-plugin-pwa` mit `registerType: 'autoUpdate'`; Supabase-Aufrufe (`/rest/`, `/auth/`, `/functions/`) werden nie gecacht. `public/_redirects`: `/* /index.html 200`.
- Icon: Bordeaux-Quadrat mit weißem „P“ in Bricolage Grotesque wie im Artboard `Sidebar`.

- [ ] **Step 1: Failing Test:** `src/pwa.test.ts` importiert die exportierte Manifest-Konfiguration aus `vite.config.ts` (als benannter Export `manifest`) und prüft `name`, `lang`, `display`, `theme_color` sowie, dass die Runtime-Caching-Regeln keine URL mit `supabase.co` abdecken.
- [ ] **Step 2:** `npx vitest run src/pwa.test.ts` → FAIL.
- [ ] **Step 3:** Konfiguration und Icons anlegen.
- [ ] **Step 4:** Test PASS; `npm run build && npx vite preview`; Lighthouse-Check „Installable“ grün.
- [ ] **Step 5: Commit** `git commit -m "Make the planner installable as a PWA"`

### Task 9: Betrieb – CI, Keep-alive, Backup, Deployment, README

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/keepalive.yml`, `.github/workflows/backup.yml`, `README.md`

**Interfaces:**
- Consumes: `public.ping()` (Task 3).
- `ci.yml` (Pull Requests und Pushes auf Feature-Branches): `npm ci`, `eslint`, `tsc --noEmit`, `vitest run`, `deno test supabase/functions`, `supabase start` + `supabase test db`.
- `keepalive.yml`: täglich 05:17 UTC; `curl --fail` auf `$SUPABASE_URL/rest/v1/rpc/ping` mit `apikey: $SUPABASE_ANON_KEY` (GitHub-Secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY`). Schlägt der Aufruf fehl, scheitert der Workflow sichtbar.
- `backup.yml`: sonntags 03:41 UTC und manuell auslösbar; `supabase db dump --db-url "$SUPABASE_DB_URL"` für Schema und Daten, `gpg --batch --symmetric --cipher-algo AES256 --passphrase "$BACKUP_PASSPHRASE"`, Upload nach Cloudflare R2 (Bucket mit EU-Jurisdiktion) über die S3-API mit `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`, `R2_BUCKET`. Dateiname `planner-YYYY-MM-DD.sql.gpg`. Nichts davon landet im Log.
- `README.md`: lokale Entwicklung (Node 26, Docker, `supabase start`, `.env.local`), Tests, sowie die einmalige Einrichtung durch Christian:
  1. Supabase-Projekt in Frankfurt anlegen, Migrationen mit `supabase db push` einspielen, ersten Vorstand per SQL anlegen (Insert in `people` mit eigener E-Mail und `access='vorstand'`).
  2. Auth: Signups aus, Site-URL und Redirect auf die Pages-Domain, eigenes SMTP mit dem 1&1-Postfach (Host, Port und Verschlüsselung laut IONOS-Hilfe, Absender = Vereinsadresse), deutsche Mailvorlagen aus `config.toml` übernehmen, Sendelimit des Postfachs prüfen.
  3. `supabase functions deploy invite-person`.
  4. Cloudflare Pages mit dem GitHub-Repo verbinden, Build `npm run build`, Ausgabe `dist`, Umgebungsvariablen `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
  5. GitHub-Secrets für Keep-alive und Backup setzen; R2-Bucket mit EU-Jurisdiktion anlegen; Backup einmal manuell auslösen und Wiederherstellung lokal mit `gpg -d … | psql` testen.

- [ ] **Step 1:** Workflows schreiben; `actionlint` lokal laufen lassen (oder `npx --yes action-validator`), Ergebnis ohne Fehler.
- [ ] **Step 2:** Workflows auf einem Feature-Branch pushen; CI-Lauf grün; Keep-alive und Backup per `workflow_dispatch` gegen das echte Projekt auslösen, sobald Christian die Secrets gesetzt hat. Backup-Datei in R2 vorhanden, Entschlüsselung und Import in eine lokale Datenbank klappt.
- [ ] **Step 3:** README schreiben; jeden Befehl darin einmal ausführen.
- [ ] **Step 4: Commit** `git commit -m "Add CI, keep-alive, backup and setup guide"`

---

## Weitere Stufen

Jede Stufe bekommt einen eigenen Plan, wenn die vorherige läuft. Sie bauen auf den Schnittstellen dieses Plans auf (`people`, `is_vorstand()`, `useAuth`, `AppShell`, `Panel`, `EmptyState`, `Cta`):

2. Aufgaben und offene Punkte, inkl. Aufgaben-Zugang mit Ablauf 30 Tage nach der letzten erledigten Aufgabe und Personen ohne Zugang.
3. Events, Einkaufslisten, Mitwirkende einladen (Ablauf 30 Tage nach dem letzten Event, Namen sichtbar, E-Mails nicht).
4. Spiele: manuelle Pflege, täglicher fussball.de-Import (mit dem Keep-alive zusammengelegt), Spielplan-Abgleich, Spiele planbar.
5. Sitzungen und Protokolle mit Upload, KI-Auswertung mit Bestätigung, lokaler Entwurfssicherung und KI-Budget von 5 € im Monat.
6. Chatbot (nur lesend, mit den Rechten des angemeldeten Nutzers).
7. Benachrichtigungen: Web Push (nur Titel und Fälligkeit) und WhatsApp-Teilen-Knopf.
