# Briefing: Chefsache Weihnachtsedition auf Cloudflare bringen

Du übernimmst eine fertige, getestete Demo-Seite und sollst sie auf Cloudflare hosten. Optional kommen ein eigener Live-Dienst und neue Stimmen dazu. Lies das hier einmal ganz, bevor du etwas änderst.

## Projekt in Kürze

- **Chefsache** ist ein Selbsttest für Führungskräfte. Er stammt aus dem Hackathon im Fach Strategisches Management bei Prof. Dr. Markus Böhm (HAW Landshut); das Team sind Nicolas Späth, Tobias Brunnhuber und Aaron Rinberger.
- Grundlage ist die Exploitative-Leadership-Skala (Schmid, Pircher Verdorfer & Peus, 2019): 15 Aussagen in fünf Bereichen, Skala 1 bis 5.
- Chefsache legt drei Blickwinkel nebeneinander: Selbstbild der Führungskraft, anonyme Teamsicht (sichtbar erst ab 3 Antworten) und eine KI-Auswertung eigener Mails.
- Das Endprodukt ist eine Spring-Boot-App und liegt woanders. **Hier geht es nur um die Weihnachts-Präsentationsdemo**: eine einzelne HTML-Datei.
- In der Weihnachtsedition ist Santa der Chef. Die Wichtel sind die Studierenden im Hörsaal: Sie scannen einen QR-Code und bewerten Santa live.

## Ablauf der Seite

1. **Startseite**: Logo und fünf Lebkuchen-Kekse mit Zuckerguss (Ausgangslage, Problemstellung, Lösung, Nutzen, Reflexion für den Einsatz). → bzw. der Presenter hebt sie nacheinander hervor, der nächste Druck startet die Geschichte.
2. **Intro-Geschichte** „Eine Woche mit Santa“: animierte Szene mit Stimmen (Santa, Holly, Rudolph) und Musik. Auf der letzten Karte steht der QR-Code.
3. **Santa (Führungskraft)**: Login → 15 Fragen zum Selbstbild → Mail-Analyse mit Santas Beispielmails. Online ist die Analyse simuliert, es gibt keinen API-Aufruf.
4. **Teamsicht**: QR-Code, Team-Passwort und der Live-Rücklauf.
5. **Auswertung**: Selbstbild, Wichtel und Mails im Vergleich.
6. **Wichtel-Handy** (über den QR-Code): Passwort → 15 Fragen → Ergebnis mit Tipps. Die 15 Zahlen gehen live an Santas Ansicht.
7. **Demo-Menü** unten: Beispiel einsetzen, Santa komplett, Originalversion (normale Edition als Overlay, ist in der Datei enthalten) und Neustart.

## Die Datei `site/index.html`

- Komplett eigenständig (~1,8 MB): CSS, JS, Logo, QR-Bibliothek, alle MP3s (Base64) und die normale Edition sind eingebettet. Es gibt keinen Build-Schritt fürs Hosten.
- Es ist die **Online-Fassung**: Sie enthält nicht den Bewertungs-Prompt der Mail-Analyse und keine Schlüssel. Daran nichts ändern.
- Speicher im Browser (localStorage):
  - `chefsache-demo-v1` (Zustand)
  - `chefsache-demo-konten` (Demo-Konten)
  - `chefsache-xmas-live` (Live-Runde: Kanal, Adresse, empfangene Antworten)
- Zugänge: Santa / `hohoho`. Team-Passwort `Rudolph`, Groß- und Kleinschreibung egal; der Einladungscode im QR ist dafür `bzq3gt`.
- Nützliche Suchbegriffe in der Datei:
  - `const RELAY` (Live-Dienst)
  - `pitch: [` (Texte der Lebkuchen auf der Startseite)
  - `LIVE_TRUST_LEAD` (Datenschutz-Hinweis)
  - `const XV =` (Längen der Sprechzeilen)
  - `id="xi-audio"` (MP3-Block)
  - `id="xi-orig"` (eingebettete Originalversion)
  - `const HOSTED_URL` (Rückfall-Adresse auf claude.ai)

## So funktioniert Live

- **QR-Inhalt**: `<Adresse der Seite>#team-<code>.<kanal>`. Der Kanal hat 10 Zeichen `[a-z0-9]`.
  - Die Adresse ist `location.origin + location.pathname`, sobald die Seite unter http(s) läuft, aber nicht auf localhost und nicht auf claude.ai.
  - Läuft die Seite als Datei, kann man die Adresse in der Teamsicht unter „Live-Bewertungen einrichten“ eintragen.
  - Sonst führt der QR ohne Live auf `HOSTED_URL`.
- **Kanalname beim Relay**: `chefsache-xm-<kanal>`. Neustart oder „Neue Runde starten“ erzeugen einen neuen Kanal.
- **Handy sendet**: `POST <RELAY><kanalname>` mit Text-Body (JSON), etwa `{"v":1,"id":"<10 Zeichen>","a":[15 Zahlen 1..5]}`. Die Reihenfolge entspricht dem Fragebogen.
  - Die Anfrage geht ohne eigene Header raus, also ohne CORS-Preflight. Nötig ist nur `Access-Control-Allow-Origin: *`.
  - Texte (Situationen) werden nie gesendet.
- **Santa empfängt**:
  - `EventSource <RELAY><kanalname>/sse?since=all`. Erwartet werden `data:`-Zeilen mit JSON `{"event":"message","message":"<der gesendete Body>", ...}`.
  - Rückfall: `GET <RELAY><kanalname>/json?poll=1&since=all` mit denselben Objekten als NDJSON, alle 10 s.
  - Die Seite entfernt Doppelte über `id`. Ab 3 Antworten ersetzen die echten Werte die sechs Beispiel-Wichtel.
- **Relay im Moment**: der öffentliche Dienst `https://ntfy.sh/`. Er hält Nachrichten bis zu 12 Stunden vor. In claude.ai ist er gesperrt, auf normalen Hosts funktioniert er.
- **Relay tauschen, ohne den Code anzufassen**: Eine Zeile in den `<head>` setzen:
  `<meta name="chefsache-relay" content="https://eure-domain.de/relay/">` (https, mit `/` am Ende).
  Die Hinweistexte auf der Seite nennen dann automatisch euren Hostnamen statt ntfy.sh.

Getestet ist alles mit einem Nachbau dieser Schnittstelle, mit mehreren Handys parallel: QR → eigene Adresse, Senden, Empfang, Umschalten ab 3 und „Aktualisieren“. Auch das Meta-Tag mit einem fremden Relay-Host ist getestet. Gegen das echte ntfy.sh konnte noch nicht getestet werden; das ist Teil deiner Aufgabe 1.

## Deine Aufgaben

### 1. Hosten (Pflicht)

- `site/index.html` per Cloudflare Pages hochladen: Direct Upload im Dashboard (Ordner oder Zip) oder `wrangler pages deploy site`. Alternativ als Unterordner in ein bestehendes Pages-Projekt.
- Domain oder Subdomain verbinden, https muss an sein.
- Dann den Test aus der ANLEITUNG durchspielen, mit echtem Handy und echtem ntfy.sh.
- Am Ende Nico die fertige Adresse schicken.

### 2. Eigener Relay (optional)

Ein ntfy-kompatibler Mini-Dienst unter z. B. `https://<domain>/relay/`. Danach nur das Meta-Tag oben setzen.

- **Endpunkte** (genau wie oben beschrieben): `POST /relay/<kanalname>`, `GET /relay/<kanalname>/sse?since=all` und `GET /relay/<kanalname>/json?poll=1&since=all`.
- **Prüfen**:
  - Kanalname gegen `^chefsache-xm-[a-z0-9]{10}$`.
  - Body höchstens etwa 512 Byte.
  - Höchstens 300 Nachrichten je Kanal.
  - Nach 12 Stunden löschen.
- **CORS**: `Access-Control-Allow-Origin: *` auf allen Antworten. `OPTIONS` mit 204 beantworten schadet nicht.
- **SSE darf einfach sein**: Alle gespeicherten Nachrichten senden, dann mit `retry: 2000` schließen. Der Browser verbindet sich von selbst neu, und die Seite filtert Doppelte. Genau dieses Muster ist getestet.
- **Speicher**: Etwas Konsistentes wie D1 oder ein Durable Object je Kanal. KV ist für Live ungeeignet, weil Schreibvorgänge verzögert an anderen Standorten ankommen.
- **Wichtig**: Pages Functions (`/functions`) werden über den Dashboard-Drag-and-Drop **nicht** mit hochgeladen. Entweder per Wrangler deployen oder als eigenen Worker auf der Route `/relay/*`.
- Danach den Test aus der ANLEITUNG wiederholen.

### 3. Neue Stimmen mit Gemini TTS (optional, nur vorbereitet)

- `stimmen/zeilen.json` enthält alle 13 Zeilen mit ID, Figur, Text und heutiger Länge:
  - Santa: `s1` bis `s9`
  - Holly, eine Wichtelin: `h1`, `h2`
  - Rudolph: `r1`, `r2`; `r1` beginnt geflüstert („Psst, Wichtel!“).
- Pro Zeile eine MP3 erzeugen und `<id>.mp3` nennen. Dann `python3 stimmen/stimmen_tauschen.py site/index.html neue_stimmen/` ausführen.
  - Das Skript misst die Längen mit ffprobe, schreibt sie in `const XV` und ersetzt die MP3s im Block `xi-audio`. Vorher legt es eine `.bak` an.
  - Fehlende Dateien behalten die alte Aufnahme.
- Empfehlung: Mono, 24 bis 44,1 kHz, 48 bis 64 kbit/s, Stille am Anfang und Ende knapp halten, Lautheit pro Zeile gleich (etwa −16 LUFS). Jede MP3 landet als Base64 in der Seite, die Handys laden sie mit; also klein halten.
- Die Seite mischt selbst: Musik leise unter der Sprache (`const ML = { base: 0.36, duck: 0.14, end: 0.55 }`).
- Optional ersetzt `music.mp3` die Musik (Parameter `--music-pre` und `--music-loop`).
- Der Gemini-Schlüssel gehört nur in eine Umgebungsvariable, nie in Dateien, die gehostet oder committet werden.

## Regeln

- Nur die Online-Fassung hosten. Der Bewertungs-Prompt der Mail-Analyse stammt von Ayyaz Mehmood (Doktorand bei Prof. Böhm). Er darf nicht öffentlich ins Netz oder in ein öffentliches Repo.
- Keine API-Schlüssel (OpenAI, Gemini, Cloudflare-Token) in Seite oder Repo.
- Live überträgt nur Zahlen, nie Namen oder Freitext. So soll es bleiben, denn die Werte erscheinen live auf dem Beamer.
- Der Quellcode samt Build liegt bei Nico. Änderungen an der `index.html` bitte als kurze Liste an ihn zurückmelden (was, wo, warum), damit sie im nächsten Build nicht verloren gehen.
