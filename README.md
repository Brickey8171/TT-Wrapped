<img src="icons/icon-192.png" width="96" alt="">

# TT-Wrapped

Dein Jahr auf TikTok als Rückblick zum Durchwischen. Du wählst deinen TikTok-Datenexport aus, und die App macht daraus Karte für Karte dein persönliches Wrapped.

**App öffnen: <https://brickey8171.github.io/TT-Wrapped/>** (sobald GitHub Pages eingerichtet ist)

![Zwölf Karten aus einem Rückblick mit erfundenen Daten](docs/uebersicht.png)

*Die Bilder zeigen erfundene Beispieldaten.*

## Was die App kann

- **Jedes Jahr:** Das Jahr kommt aus deiner Datei. Deckt sie mehrere Jahre ab, kannst du wechseln.
- **Viele Karten:** gesehene Videos, geschätzte Stunden, Stoßzeit, stärkster Tag, Suchen, Kommentare, meistgesehenes Video, dein TikTok-Mensch, Münzen und dein Typ.
- **Persönliche Seiten:** dein erstes Video des Jahres, gescrollte Kilometer, dein TikTok-Wochentag, längste Sitzung und längste Pause, besondere Tage, Suchwörter, Suchen nach Mitternacht, gespeicherte Videos, dein ältester Follow und der Vergleich mit dem Vorjahr.
- **Für Streamer:** Zeit auf Sendung, größter Stream, Herzen und Sendeplan.
- **Für Creator:** alle Videos und Likes, die drei größten Hits, Upload-Tag, Likes pro Video und neue Follower.
- **Nur was passt:** Fehlen die Daten für eine Karte, wird sie weggelassen.
- **Alle Formate:** `.zip`, `.json` und `.txt`.
- **Als App:** lässt sich installieren und läuft nach dem ersten Öffnen ohne Internet.
- **Zum Teilen:** macht aus der letzten Karte ein Bild. Einzelne Suchen kannst du ausblenden.
- **Streamer-Modus:** ein Knopf blendet alle Nutzernamen aus, auch deinen eigenen und solche in Suchen, Kommentaren und im Bild. Er lässt sich schon vor dem Import einschalten.
- **Zwei Sprachen:** Deutsch, auf Knopfdruck auch Englisch.

## So bekommst du deine Datei

1. Tippe in der TikTok-App auf **Profil → Menü ☰ → Einstellungen und Datenschutz → Konto → Deine Daten herunterladen**.
2. Wähle alle Daten aus.
3. Wähle als Dateiformat **JSON** oder **TXT**.
4. Tippe auf **Daten anfordern**.
5. Warte, bis TikTok fertig ist. Das kann ein paar Tage dauern. Lade die Datei dann bald herunter, denn sie läuft ab.
6. Wähle die Datei in TT-Wrapped aus. Eine `.zip` musst du nicht entpacken.

## Als App installieren

- **iPhone und iPad:** Seite in Safari öffnen, auf Teilen tippen, dann auf „Zum Home-Bildschirm“.
- **Android und Computer:** in Chrome oder Edge auf „App installieren“ tippen.

## Datenschutz

- Deine Datei wird nur in deinem Browser gelesen und nirgends hochgeladen.
- Eine Content Security Policy in der `index.html` verbietet dem Browser Verbindungen zu fremden Servern.
- Schriften und Bibliotheken liegen im Repo. Es gibt keine Cookies, keine Werbung und kein Tracking.
- Gespeichert werden nur deine Sprachwahl, die Streamer-Einstellung und die Dateien der App selbst, damit sie offline läuft. Deine Auswertung ist weg, sobald du die Seite schließt.
- Beim Öffnen der Seite sieht der Anbieter des Hostings, hier GitHub, wie bei jeder Website deine IP-Adresse.

## Selbst hosten mit GitHub Pages

1. Lade den Inhalt dieses Ordners in ein Repo namens `TT-Wrapped` hoch, Branch `main`.
2. Öffne im Repo **Settings → Pages**.
3. Wähle bei **Source** „Deploy from a branch“, dann `main` und `/ (root)`, und speichere.
4. Nach ein paar Minuten ist die Seite unter `https://DEIN-NAME.github.io/TT-Wrapped/` erreichbar.

Heißt dein Konto oder Repo anders, passe die Adressen bei `og:url` und `og:image` in der `index.html` und den Link oben an.

## Entwickeln

Es gibt keinen Build-Schritt. Du brauchst nur einen kleinen Webserver, weil der Service Worker nicht mit `file://` läuft:

```sh
npm start   # startet einen lokalen Server
npm test    # prüft das Einlesen und Zählen, ab Node 20
```

| Pfad | Inhalt |
| --- | --- |
| `index.html` | Grundgerüst und Sicherheitsregeln |
| `js/core.js` | liest den Export und berechnet die Statistik |
| `js/app.js` | Startseite, Grundkarten, Zeichnungen und Bild |
| `js/karten.js` | persönliche Seiten und Streamer-Seiten |
| `css/style.css` | Gestaltung |
| `sw.js` | Offline-Betrieb |
| `manifest.webmanifest` | Angaben für die Installation |
| `tests/` | Tests mit erfundenen Daten |

Neue Dateien, die offline da sein sollen, gehören in die Liste `DATEIEN` in `sw.js`. **Checke nie einen echten TikTok-Export ein.** Die `.gitignore` fängt die üblichen Dateinamen ab.

## Wie gezählt wird

- Ein Video zählt jedes Mal, wenn es im Wiedergabeverlauf steht, auch wenn du weitergewischt hast.
- TikTok liefert keine Wiedergabezeit. Die Stunden sind aus den Abständen zwischen den Videos geschätzt: höchstens 2 Minuten pro Video, und ab 10 Minuten zählt es als Pause.
- Manche Listen im Export, zum Beispiel Likes, reichen möglicherweise nicht das ganze Jahr zurück.
- Das Alter eines Videos wird aus seiner ID berechnet.
- Die gescrollten Kilometer rechnen mit 8 cm pro Video.
- Das Vorjahr wird nur über Tage verglichen, die aus beiden Jahren in der Datei stecken.
- Aufrufe, Likes und Schenkende von LIVEs sind die Zahlen aus dem Export, zusammengezählt über alle Streams.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Enthalten sind außerdem [JSZip](vendor/LIZENZ-JSZip.md) sowie die Schriften [Dela Gothic One](fonts/LIZENZ-Dela-Gothic-One.txt) und [Instrument Sans](fonts/LIZENZ-Instrument-Sans.txt) unter ihren eigenen Lizenzen.

TT-Wrapped ist ein privates Projekt. Es gehört nicht zu TikTok und wird nicht von TikTok unterstützt.
