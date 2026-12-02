# Vereins-Planner TSV Pilgerzell – Design

Stand: 2026-12-02

## 1. Worum es geht

Der Vorstand des TSV Pilgerzell (Mehrspartenverein: Fußball, Volleyball, Turnen) organisiert Sitzungen, Events, Spieltage, Einkäufe und Aufgabenverteilung heute ausschließlich in den Vorstandssitzungen und über WhatsApp. Informationen gehen dabei verloren, Zuständigkeiten sind nicht nachvollziehbar, Termine werden nicht systematisch mit dem Spielbetrieb abgeglichen.

Der Vereins-Planner ist eine **Vorstands-Zentrale**: ein Dashboard als Startpunkt, von dem aus der Vorstand plant und steuert. Das Sitzungsprotokoll ist ein Baustein unter mehreren, nicht der Mittelpunkt.

Kernidee: Auf einen Blick sehen, **was als Nächstes ansteht** (Spiele, Events), **was offen ist** (Aufgaben, Themen) und **was besorgt werden muss** (Einkäufe). KI nimmt Schreib- und Sortierarbeit ab, vor allem bei Protokollen.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

### Ziele

- **Dashboard** mit: nächste Spiele aller Mannschaften, anstehende Events, offene Punkte/Aufgaben (eigene zuerst), offene Einkaufslisten.
- **Events planen** mit Zuständigkeiten, Aufgaben und Einkaufsliste; **Abgleich mit dem Spielplan** (Hinweis bei Überschneidung mit Spieltagen, insbesondere Heimspielen).
- **Spieltage** der Mannschaften einsehen und für Spiele (v. a. Heimspiele) Organisation, Zuständigkeiten und Einkäufe planen – Spiele werden dafür wie Events behandelt.
- **Aufgaben/offene Punkte**: Personen zuweisen, Fälligkeit, Status, Bezug zu Sitzung/Event/Spiel.
- **Einkaufsplaner**: Einkaufslisten je Event/Spiel, Positionen abhaken, wer kauft was.
- **Sitzungsprotokolle**: in der App mitschreiben oder hochladen (Word, PDF, Foto handschriftlicher Notizen).
- **KI-Auswertung von Protokollen**: Zusammenfassung, Beschlüsse, offene Punkte, **Aufgabenvorschläge mit Personenzuordnung** – ein Vorstandsmitglied bestätigt sie, bevor sie angelegt werden.
- **Chatbot** im Planner, der Fragen zum aktuellen Vereinsstand beantwortet (nur lesend).
- **Benachrichtigungen**: E-Mail bei Aufgabenzuweisung und nahender Fälligkeit; „In WhatsApp teilen“-Knopf an Protokollen, Aufgaben, Events und Einkaufslisten.
- **Nutzbar auf Tablet/Rechner** (Hauptnutzung in der Sitzung) **und Handy** (nachschauen, abhaken), als normale Webanwendung im Browser, ohne Installation.

### Nicht-Ziele (vorerst)

- Rechnungsfreigaben.
- Offizielle WhatsApp-Anbindung (Business Platform) und Chatbot in WhatsApp – möglicher zweiter Ausbauschritt; die Architektur hält Benachrichtigungen dafür austauschbar.
- Chatbot, der Daten ändert (Aufgaben anlegen, Einträge auf Listen setzen) – späterer Ausbau.
- Mitgliederverwaltung, Beiträge, Finanzen.
- Öffentliche Inhalte – das bleibt Sache der Vereinswebsite.
- Automatischer Import von Volleyball-/Turnterminen.
- Offline-Modus. Im Vereinsheim gibt es WLAN (vom Nutzer bestätigt).

### Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch funktioniert)

- KI legt Aufgaben ungeprüft an und weist sie falschen Personen zu.
- Laufende Kosten über die KI-Obergrenze hinaus (Ziel: Betrieb ~0 €, KI höchstens 5 € im Monat, getragen vom Verein).
- Wartungsaufwand, den eine einzelne Person nebenher nicht tragen kann.
- Mitwirkende (Helfer) sehen Vorstandsinterna wie Protokolle.
- Vorstandsdaten verlassen die EU.

## 3. Rahmenbedingungen

- **Betrieb:** Eine Person (Christian) baut, betreibt und wartet alles.
- **Kosten:** Betrieb kostenlos. Die KI-Kosten übernimmt der Verein, mit einer festen Obergrenze von 5 € im Monat.
- **E-Mail:** Der Verein hat ein Postfach bei 1&1 (IONOS). Es dient als Absender der Anmelde- und Einladungsmails.
- **Netz:** Im Vereinsheim gibt es WLAN; Sitzungen laufen online.
- **Datenschutz:** Protokolle enthalten Namen und Vereinsinterna. Datenhaltung und KI-Verarbeitung bei Anbietern mit EU-Servern, DSGVO-konform.
- **Nutzung:** In Sitzungen auf Tablets/Rechner, eine Person protokolliert. Unterwegs auf dem Handy.
- **Kommunikation heute:** nur Sitzung und WhatsApp.
- **Spieldaten:** Die vier Fußballmannschaften (1. Herren, 2. Herren, 1. Frauen, SG Pilgerzell II/Bachrain I) sind auf fussball.de gelistet. fussball.de bietet keine offizielle Datenschnittstelle, nur Widgets.

## 4. Nutzer und Rollen

| Rolle | Sieht / darf |
|---|---|
| **Vorstand** | Alles: Dashboard, Protokolle, Aufgaben, Events, Spiele, Einkäufe, Chatbot. Kann Personen einladen. |
| **Mitwirkende** | Nur Events/Spiele, zu denen sie eingeladen wurden: deren Infos, Aufgaben und Einkaufslisten. Können eigene Aufgaben abhaken und Einkaufspositionen bearbeiten. Keine Protokolle, kein Chatbot, keine anderen Events. |
| **Aufgaben-Zugang** („light“) | Nur die eigenen Aufgaben: Titel, Beschreibung, Fälligkeit, Bezug (z. B. „Heimspiel 1. Herren“). Kann sie abhaken. Sonst nichts. Gedacht für Dritte wie Platzwart oder Trainer. |
| **Ohne Zugang** | Steht nur in der Personenliste. Kann Aufgaben zugewiesen bekommen, erfährt davon über den WhatsApp-Teilen-Knopf. Keine E-Mail-Benachrichtigung. |

- Jedes Vorstandsmitglied kann einladen (per E-Mail-Link). Eingeladene landen direkt im zugehörigen Event/Spiel.
- Anmeldung per E-Mail-Link (Magic Link), keine Passwörter.
- Die Berechtigungen werden in der Datenbank erzwungen (Row Level Security), nicht nur in der Oberfläche.

## 5. Ansätze

| Ansatz | Kosten | Trade-off | Entscheidung |
|---|---|---|---|
| **A) Cloud-Bausteine mit Gratis-Kontingent** (Supabase + statisches Hosting + Mistral) | ~0 €, KI ~1–2 €/Monat | Kaum Wartung; abhängig von Gratis-Bedingungen; Supabase Free pausiert nach 7 Tagen Inaktivität | **Gewählt** |
| B) Eigener kleiner Server (z. B. Hetzner VPS) | ~4–5 €/Monat + KI | Volle Kontrolle; Updates, Backups, Sicherheit liegen beim Betreiber | Verworfen – zu viel Wartung |
| SAP BTP / CAP | Gratis-Stufe ungeeignet | HANA Free stoppt nachts, für einen Verein überdimensioniert | Verworfen |
| Notion / Airtable | gratis | Spielplan-Abgleich, KI-Abläufe und Rollenmodell stoßen an Grenzen | Verworfen |
| Raspberry Pi zu Hause | Strom | Selbst gehostet, Verfügbarkeit/Zugriff von außen/Backups beim Betreiber | Vom Nutzer verworfen |

Gewählt wurde A, weil es am besten zu „kostenlos und wenig Pflege“ passt. Ein späterer Umzug auf B bleibt möglich (Supabase ist Postgres und selbst hostbar).

## 6. Entscheidungen zum „Wie“

### Vom Nutzer entschieden

- Ansatz A (Cloud-Bausteine mit Gratis-Kontingent).
- Reine Webanwendung im Browser, keine installierbare App.
- Rollen: Vorstand und eingeladene Mitwirkende für bestimmte Bereiche (Events); dazu ein Aufgaben-Zugang für Dritte (siehe unten).
- KI für Protokolle (Zusammenfassung, Aufgaben zuordnen) und ein integrierter Chatbot.
- Rechnungsfreigaben vorerst nicht.
- Tablet/Rechner für Sitzungen, Handy muss ebenfalls gut funktionieren.
- Benachrichtigungen per E-Mail + WhatsApp-Teilen-Knopf; offizielle WhatsApp-Anbindung als späterer Ausbauschritt.
- Anmeldemails kommen über das Vereinspostfach bei 1&1.
- Der Verein trägt die KI-Kosten, gedeckelt bei 5 € im Monat.
- Aufgaben dürfen auch an Dritte gehen; dafür gibt es einen Aufgaben-Zugang, der nur die eigenen Aufgaben zeigt.
- Kein Offline-Modus nötig, im Vereinsheim gibt es WLAN.
- Spielpläne werden automatisch von fussball.de gelesen; das Restrisiko aus den Nutzungsbedingungen ist akzeptiert.

### Calls des Designers (vom Nutzer korrigierbar)

- **Backend:** Supabase (Postgres, Auth mit Magic Link, Storage für Uploads, Row Level Security, Edge Functions, `pg_cron`), Region Frankfurt (eu-central-1).
- **Frontend:** Single-Page-App mit React + TypeScript + Vite, Tailwind CSS, shadcn/ui-Komponenten. Hosting auf Cloudflare Pages (kostenlos, auch für Vereinsnutzung zulässig).
- **KI:** Mistral (La Plateforme, EU-Hosting). Aufrufe ausschließlich serverseitig über Supabase Edge Functions; der API-Schlüssel liegt nur dort.
- **Eigenes Repository** für den Planner, getrennt von der Website (eigener Lebenszyklus, eigenes Deployment). Der Ordner `Vereins Planner` wird dazu ein eigenständiges Git-Repo.
- **KI-Aufgabenvorschläge** werden nie automatisch angelegt: Sie erscheinen als Vorschlagsliste unter dem Protokoll; ein Vorstandsmitglied bestätigt, ändert oder verwirft jeden Vorschlag.
- **Chatbot nur lesend:** Er bekommt Werkzeuge (Function Calling), die den aktuellen Stand abfragen – nächste Spiele, Events, offene Aufgaben, Einkaufslisten, Protokoll-Zusammenfassungen. Keine Vektordatenbank nötig; die Datenmenge eines Vereins passt in strukturierte Abfragen. Der Chatbot nutzt die Rechte des angemeldeten Nutzers.
- **Spiele als planbare Termine:** Ein Spiel kann wie ein Event Zuständigkeiten, Aufgaben und eine Einkaufsliste bekommen. Technisch teilen sich Events und Spiele die Planungsbausteine.
- **Spielplan-Abgleich:** Beim Anlegen/Ändern eines Events zeigt die App alle Spiele am selben Tag (Heimspiele hervorgehoben) als Hinweis, blockiert aber nicht.
- **fussball.de-Import:** Täglicher Job liest die Spielpläne der vier Mannschaften von den öffentlichen fussball.de-Teamseiten (Datum, Uhrzeit, Gegner, Heim/Auswärts, Spielort). Ergebnisse werden nicht benötigt. Importierte Spiele werden per fussball.de-Spielkennung aktualisiert, nicht dupliziert. Fällt der Import aus, können Spiele von Hand angelegt/korrigiert werden; manuelle Korrekturen werden vom Import nicht überschrieben. Volleyball und Turnen: nur manuell.
- **Supabase-Pause verhindern:** täglicher Aufruf (z. B. via Cloudflare Cron Trigger oder GitHub Actions), idealerweise derselbe Job wie der Spielplan-Import.
- **Protokoll-Uploads:** Word (.docx) und PDF werden in Text umgewandelt, Fotos per Mistral-OCR bzw. Vision-Modell gelesen. Originaldatei bleibt im Storage.
- **Benachrichtigungen:** E-Mail über das Vereinspostfach, verschickt aus einer Edge Function. Der Versand ist hinter einer schmalen Schnittstelle gekapselt, damit WhatsApp später als weiterer Kanal ergänzt werden kann.
- **WhatsApp-Teilen:** `https://wa.me/?text=…` mit vorformatiertem Text und Link in den Planner.
- **Sprache der Oberfläche:** Deutsch.
- **Mailversand:** Supabase Auth verschickt über eigenes SMTP mit dem 1&1-Postfach (IONOS-SMTP-Server). Zugangsdaten liegen nur in den Supabase-Einstellungen, nie im Code. Sendelimits des Postfachs prüft der Builder; bei einem Verein mit wenigen Dutzend Mails im Monat sind sie voraussichtlich kein Thema.
- **KI-Obergrenze:** Zusätzlich zu einem Ausgabenlimit im Mistral-Konto (falls angeboten) zählt die App die verbrauchten Tokens pro Monat. Ist das Budget von 5 € erreicht, sind die KI-Funktionen bis zum Monatsende gesperrt und die App sagt das deutlich; alles andere funktioniert weiter.
- **Aufgaben-Zugang:** Anmeldung wie alle per E-Mail-Link. Der Zugang bleibt bestehen, solange die Person offene Aufgaben hat, und endet 30 Tage nach der letzten erledigten Aufgabe. Ansicht wie die Handy-Seite „Aufgaben“, nur mit den eigenen Einträgen.
- **Mitwirkende:** Zugang endet 30 Tage nach dem letzten Event/Spiel, zu dem sie eingeladen sind. Sie sehen die Namen der anderen Beteiligten, aber keine E-Mail-Adressen, und haken nur eigene Aufgaben und Einkäufe ab.
- **Mail-Inhalt:** Nur Aufgabentitel, Fälligkeit und Link in den Planner, keine Protokollinhalte.
- **Entwürfe:** Der Protokoll-Editor speichert laufend; zusätzlich hält der Browser einen lokalen Entwurf, falls das WLAN kurz wegbricht. Ein echter Offline-Modus ist das nicht.
- **Backup:** Supabase Free hat keine Sicherungen. Ein wöchentlicher Job (z. B. GitHub Actions) erstellt einen verschlüsselten Datenbank-Export und legt ihn bei einem Speicher mit EU-Standort ab (z. B. Cloudflare R2 mit EU-Jurisdiktion, im Gratis-Kontingent).

## 7. Bausteine und Verhalten

### Dashboard
Startseite nach Anmeldung. Kacheln/Abschnitte:
- Nächste Spiele (alle Mannschaften, chronologisch, Heim/Auswärts markiert)
- Anstehende Events (mit Hinweis auf Spielüberschneidung)
- Meine offenen Aufgaben, danach alle offenen Punkte (Vorstand)
- Offene Einkaufslisten
- Letzte Sitzung: Zusammenfassung + noch nicht bestätigte KI-Vorschläge
- Zugang zum Chatbot
Mitwirkende sehen eine reduzierte Version mit nur ihren Events/Spielen und Aufgaben.

### Aufgaben / offene Punkte
Titel, Beschreibung, zugewiesene Person, Fälligkeit, Status (offen / in Arbeit / erledigt), optional Bezug zu Sitzung, Event oder Spiel. Ein „offener Punkt“ ist eine Aufgabe ohne zugewiesene Person (Thema, das noch geklärt werden muss).

### Events
Titel, Datum/Zeitraum, Ort, Beschreibung, verantwortliche Person(en), Aufgaben, Einkaufsliste, eingeladene Mitwirkende. Spielplan-Hinweis beim Anlegen.

### Spiele
Mannschaft, Gegner, Datum/Uhrzeit, Heim/Auswärts, Ort, Quelle (fussball.de / manuell). Optional: Organisationsverantwortliche(r), Aufgaben, Einkaufsliste, Mitwirkende – wie bei Events.

### Einkaufsplaner
Einkaufsliste je Event oder Spiel. Positionen mit Menge, Einheit, optional zuständige Person, abhakbar. Übersicht aller offenen Listen.

### Sitzungen & Protokolle
Sitzung mit Datum, Teilnehmenden, Tagesordnungspunkten. Protokoll entweder in der App mitschreiben (Editor, geeignet für Tablet/Rechner) oder hochladen. Danach „Mit KI auswerten“: Zusammenfassung, Beschlüsse, offene Punkte, Aufgabenvorschläge (Person wird aus der Mitgliederliste zugeordnet; bei Unsicherheit bleibt sie leer). Bestätigte Vorschläge werden normale Aufgaben mit Bezug zur Sitzung.

### Chatbot
Chatfenster für den Vorstand. Beantwortet Fragen zum aktuellen Stand über Lesewerkzeuge. Antworten nennen, worauf sie sich stützen (z. B. Link zum Event).

### Personen
Liste aller Personen mit Name, E-Mail (optional bei Personen ohne Zugang) und Zugangsart: Vorstand, Mitwirkende, Aufgaben-Zugang oder ohne Zugang. Einladen per E-Mail. Der Zugang lässt sich später ändern oder entziehen.

## 8. Ausbaustufen

Die Reihenfolge liefert früh Nutzen und hebt die KI auf ein stabiles Datenfundament:

1. **Fundament:** Repo, Supabase-Projekt, Anmeldung mit Mailversand über das 1&1-Postfach, Rollen, Personen, Dashboard-Gerüst, wöchentliches Backup.
2. **Aufgaben & offene Punkte**, inkl. Aufgaben-Zugang und Personen ohne Zugang.
3. **Events, Einkaufslisten, Mitwirkende einladen.**
4. **Spiele:** manuelle Pflege, fussball.de-Import, Spielplan-Abgleich, Spiele planbar machen.
5. **Sitzungen & Protokolle** inkl. Upload, KI-Auswertung mit Bestätigung und KI-Budget.
6. **Chatbot** (lesend).
7. **Benachrichtigungen:** E-Mail, WhatsApp-Teilen-Knopf.

Später (nicht Teil dieses Designs): offizielle WhatsApp-Anbindung inkl. Chatbot in WhatsApp, schreibender Chatbot, KI-Vorschläge für Einkaufslisten aus früheren Events, Rechnungsfreigaben.

## 9. Visuelles Design (vom Nutzer abgenommen am 2.12.2026)

Verbindliche Vorlage ist der Design-Canvas: https://claude.ai/code/artifact/4ff6f997-7b34-4ea9-b63d-7294d062235c (Version 30); eine Kopie der Quelldateien liegt unter `docs/design/canvas/`, die gemeinsamen Tokens unter `docs/design/tokens.css`. Er enthält jede Seite als eigenes Artboard: 17 Seiten für Rechner und Tablet, 5 für das Handy und die gemeinsame Navigation als Baustein. Geprüft gegen die Skills frontend-design, design-taste-frontend, high-end-visual-design und die Web Interface Guidelines.

### Tokens

| Rolle | Hell | Dunkel |
|---|---|---|
| Hintergrund | #EEF0F3 | #0D121B |
| Fläche (Karten, Felder) | #FBFBFC | #151C28 |
| Text / Überschriften | #151A23 / #14233F | #E6EAF1 / #F0F3F8 |
| Gedämpfter Text | #586071 | #9AA3B4 |
| Navigation | #1A2C4E | #0A0F18 |
| Dunkelblau (Heimspiel, Spielplan-Kacheln) | #1A2C4E | #33528A |
| Akzent Bordeaux (einziger Akzent) | #8A2545 | #A8355A (Text #F193B0) |
| Erfolg / Warnung | #2F6B4F / #7A5410 | #86CDA8 / #F0C46A |

- Schriften: Bricolage Grotesque für Überschriften, Geist für Text, beide über Google Fonts mit `font-display: swap`. Zahlen mit `tabular-nums`.
- Icons: Phosphor, Variante Light, eine Familie im ganzen Projekt.
- Rundungen: Karten 22 px, innere Elemente 14 px, Eingabefelder 12 px, Knöpfe und Chips als Pille.
- Karten mit Doppelrand: feiner Ring plus zweiter, sehr heller Außenring und weicher, blau getönter Schatten. Keine harten grauen Rahmen.
- Hauptknöpfe: Pille in Bordeaux mit Icon in eigenem Kreis am rechten Rand; beim Drücken `scale(.98)`.
- Navigation: am Rechner eine abgesetzte, abgerundete Seitenleiste; auf dem Handy eine schwebende Tab-Leiste mit Milchglas, aktiver Eintrag mit Bordeaux-Hinterlegung.
- Bewegung: einmaliges, gestaffeltes Einblenden beim Laden (nur `transform` und `opacity`, Kurve `cubic-bezier(.32,.72,0,1)`); aus bei `prefers-reduced-motion`. Keine Scroll-Animationen.
- Dunkelmodus folgt der Systemeinstellung.

### Bildschirme

Rechner/Tablet: Anmelden, Übersicht, Übersicht für Mitwirkende, Assistent, Aufgaben, Aufgabe anlegen, Sitzungen, Sitzung mit KI-Auswertung, Protokoll hochladen, Termine (Monatskalender mit Liste aller Termine des Monats darunter, filterbar nach Events, Spielen, Sitzungen), Event anlegen, Event-Detail, Spielplan, Spieltag organisieren, Einkaufslisten, Personen & Einladungen, Einstellungen.
Handy: Übersicht, Aufgaben, Termine, Einkauf, Assistent.
Für den Aufgaben-Zugang gibt es kein eigenes Artboard; er nutzt die Handy-Seite „Aufgaben“ ohne Tab-Leiste und nur mit eigenen Einträgen.

### Pflichten aus den Web Interface Guidelines

- Sprunglink „Zum Inhalt springen“ auf jeder Seite, sichtbarer Fokus-Rahmen (3 px), Klickflächen mindestens 44 px.
- Jedes Feld mit Label, `name` und passendem `autocomplete`; Platzhalter enden auf „…“; E-Mail-Felder ohne Rechtschreibprüfung.
- Chat-Verlauf als `role="log"` mit `aria-live="polite"`.
- Filter und Tabs spiegeln sich in der URL.
- Löschen nur mit Bestätigung oder Rückgängig.
- Datum und Zahlen über `Intl` formatieren.

### Bewusst nicht übernommen

Großgeschriebene Mini-Labels über Überschriften, sehr großer Weißraum zwischen Abschnitten, Scroll-Animationen, Weichzeichner auf scrollenden Inhalten und Fotos. Grund: Das Werkzeug wird in Sitzungen auf Tablets genutzt, Dichte und Ruhe gehen vor Werbewirkung.

## 10. Dem Builder überlassen

- Konkretes Datenbankschema, Migrationsstruktur, Testaufbau.
- Wahl des Editors für Protokolle, Routing, State-Management.
- Konkrete Mistral-Modelle und Prompts.
- Technik des fussball.de-Imports (HTML-Parsing o. ä.) und Laufzeitumgebung des täglichen Jobs.
