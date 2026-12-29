<img src="icons/icon-192.png" width="96" alt="">

# Wrapped für TikTok und Instagram

Dein Jahr auf TikTok oder Instagram als Rückblick zum Durchwischen. Du wählst deinen Datenexport aus, und die App macht daraus Karte für Karte dein persönliches Wrapped.

- **Hauptmenü:** <https://brickey8171.github.io/TT-Wrapped/>
- **TikTok:** <https://brickey8171.github.io/TT-Wrapped/tiktok/>
- **Instagram:** <https://brickey8171.github.io/TT-Wrapped/instagram/>

Im Hauptmenü wählst du aus, welchen Rückblick du willst. Oben auf jeder Seite schaltest du um oder kommst mit dem Haus zurück. Hast du beide Dateien geladen, bleiben beide Rückblicke offen.

![Hauptmenü mit TikTok und Instagram](docs/vorschau.png)

### So sieht es aus

![Karten aus dem TikTok-Rückblick](docs/uebersicht.png)
![Karten aus dem Instagram-Rückblick](docs/instagram.png)

*Die Bilder zeigen erfundene Beispieldaten.*

## Was die App kann

- **Jedes Jahr:** Das Jahr kommt aus deiner Datei. Deckt sie mehrere Jahre ab, kannst du wechseln.
- **Nur was passt:** Fehlen die Daten für eine Karte, wird sie weggelassen.
- **Als App:** lässt sich installieren und läuft nach dem ersten Öffnen ohne Internet.
- **Zum Teilen:** macht aus der letzten Karte ein Bild. Einzelne Suchen kannst du ausblenden.
- **Streamer-Modus:** ein Knopf blendet alle Nutzernamen aus, auch deinen eigenen und solche in Suchen, Kommentaren und im Bild. Er lässt sich schon vor dem Import einschalten.
- **Zwei Sprachen:** Deutsch, auf Knopfdruck auch Englisch.

### TikTok

- **Viele Karten:** gesehene Videos, geschätzte Stunden, Stoßzeit, stärkster Tag, Suchen, Kommentare, meistgesehenes Video, dein TikTok-Mensch, Münzen und dein Typ.
- **Persönliche Seiten:** dein erstes Video des Jahres, gescrollte Kilometer, dein TikTok-Wochentag, längste Sitzung und längste Pause, besondere Tage, Suchwörter, Suchen nach Mitternacht, gespeicherte Videos, dein ältester Follow und der Vergleich mit dem Vorjahr.
- **Für Streamer:** Zeit auf Sendung, größter Stream, Herzen und Sendeplan.
- **Für Creator:** alle Videos und Likes, die drei größten Hits, Upload-Tag, Likes pro Video und neue Follower.
- **Formate:** `.zip`, `.json` und `.txt`.

### Instagram

- **Likes:** verteilte Herzen, dein Lieblingsaccount, Hashtags, dein Rekord in 10 Minuten, alle Jahre im Vergleich.
- **Nachrichten:** dein Postfach, dein Mensch, wer schneller antwortet, deine Emojis, verschickte Reels und Anrufe.
- **Leute:** neue Follower, dein ältester Follow und wer dir nicht zurück folgt.
- **Dein Tag:** Stoßzeit, stärkster Wochentag, stärkster Tag und längste Pause.
- **Außerdem:** Kommentare, Storys, Suchen, gespeicherte Beiträge, Werbeanteil und eigene Beiträge.
- **Formate:** `.zip` und `.json`, auch mehrere auf einmal. HTML geht nicht.

## So bekommst du deine Datei

### TikTok

1. Tippe in der TikTok-App auf **Profil → Menü ☰ → Einstellungen und Datenschutz → Konto → Deine Daten herunterladen**.
2. Wähle alle Daten aus.
3. Wähle als Dateiformat **JSON** oder **TXT**.
4. Tippe auf **Daten anfordern**.
5. Warte, bis TikTok fertig ist. Das kann ein paar Tage dauern. Lade die Datei dann bald herunter, denn sie läuft ab.
6. Wähle die Datei in der App aus. Eine `.zip` musst du nicht entpacken.

### Instagram

1. Tippe in der Instagram-App auf **Profil → Menü ☰ → Kontenübersicht → Deine Informationen und Berechtigungen → Deine Informationen exportieren**.
2. Erstelle einen Export für dein Instagram-Profil und wähle, dass er auf dein Gerät exportiert wird.
3. Stell den Zeitraum auf **gesamter Zeitraum**.
4. Wähle als Format **JSON**. HTML funktioniert nicht.
5. Stell die Medienqualität auf niedrig, damit die Datei klein bleibt.
6. Warte auf die E-Mail von Instagram und lade die Datei bald herunter, denn der Link läuft ab.
7. Wähle die Datei in der App aus. Hast du mehrere `.zip` bekommen, wähle alle zusammen aus.

Instagram ändert die Namen in diesem Menü ab und zu.

## Als App installieren

- **iPhone und iPad:** Seite in Safari öffnen, auf Teilen tippen, dann auf „Zum Home-Bildschirm“.
- **Android und Computer:** in Chrome oder Edge auf „App installieren“ tippen.

## Datenschutz

- Deine Datei wird nur in deinem Browser gelesen und nirgends hochgeladen.
- Aus dem Instagram-Export werden nur die nötigen JSON-Dateien geöffnet, Fotos und Videos nicht. Texte aus Nachrichten werden nie angezeigt.
- Eine Content Security Policy verbietet dem Browser Verbindungen zu fremden Servern.
- Schriften und Bibliotheken liegen im Repo. Es gibt keine Cookies, keine Werbung und kein Tracking.
- Dauerhaft gespeichert werden nur deine Sprachwahl, die Streamer-Einstellung und die Dateien der App selbst.
- Deine Auswertung liegt nur im Sitzungsspeicher des Fensters, damit du umschalten kannst. Sie verschwindet, wenn du das Fenster schließt, oder sofort über „Meine Daten jetzt löschen“ auf der letzten Karte.
- Beim Öffnen der Seite sieht der Anbieter des Hostings, hier GitHub, wie bei jeder Website deine IP-Adresse.

## Selbst hosten mit GitHub Pages

1. Lade den Inhalt dieses Ordners in ein Repo namens `TT-Wrapped` hoch, Branch `main`.
2. Öffne im Repo **Settings → Pages**.
3. Wähle bei **Source** „Deploy from a branch“, dann `main` und `/ (root)`, und speichere.
4. Nach ein paar Minuten ist die Seite unter `https://DEIN-NAME.github.io/TT-Wrapped/` erreichbar.

Heißt dein Konto oder Repo anders, passe die Adressen bei `og:url` und `og:image` in allen drei `index.html` und die Links oben an.

## Entwickeln

Es gibt keinen Build-Schritt. Du brauchst nur einen kleinen Webserver, weil der Service Worker nicht mit `file://` läuft:

```sh
npm start   # startet einen lokalen Server
npm test    # prüft das Einlesen und Zählen, ab Node 20
```

| Pfad | Inhalt |
| --- | --- |
| `index.html`, `js/menue.js`, `css/menue.css` | Hauptmenü |
| `tiktok/`, `instagram/` | die beiden Rückblicke, gleich aufgebaut |
| `js/gemeinsam.js` | Umschalter und Merken der Auswertung |
| `…/js/core.js` | liest den Export und berechnet die Statistik |
| `…/js/app.js`, `…/js/karten.js` | Startseite, Import, Karten und Zeichnungen |
| `instagram/js/zip.js` | liest einzelne Dateien aus der ZIP, ohne sie ganz zu laden |
| `sw.js`, `manifest.webmanifest` | Offline-Betrieb und Installation, für beide |
| `tests/` | Tests mit erfundenen Daten |

Neue Dateien, die offline da sein sollen, gehören in die Liste `DATEIEN` in `sw.js`. **Checke nie einen echten Export ein.** Die `.gitignore` fängt die üblichen Namen ab.

## Wie gezählt wird

### TikTok

- Ein Video zählt jedes Mal, wenn es im Wiedergabeverlauf steht, auch wenn du weitergewischt hast.
- TikTok liefert keine Wiedergabezeit. Die Stunden sind aus den Abständen zwischen den Videos geschätzt: höchstens 2 Minuten pro Video, und ab 10 Minuten zählt es als Pause.
- Manche Listen im Export, zum Beispiel Likes, reichen möglicherweise nicht das ganze Jahr zurück.
- Das Alter eines Videos wird aus seiner ID berechnet.
- Die gescrollten Kilometer rechnen mit 8 cm pro Video.
- Das Vorjahr wird nur über Tage verglichen, die aus beiden Jahren in der Datei stecken.
- Aufrufe, Likes und Schenkende von LIVEs sind die Zahlen aus dem Export, zusammengezählt über alle Streams.

### Instagram

- Instagram verrät nicht, wie lange du in der App warst. Gezählt wird, was du getan hast: Likes, Kommentare, gesendete Nachrichten, gespeicherte und eigene Beiträge und Storys.
- Als Antwort zählt, was innerhalb von 12 Stunden kam, in Chats zu zweit. Angegeben ist der mittlere Wert (Median).
- Suchen und gesehene Werbung enthält der Export möglicherweise nur für die letzte Zeit.
- Follower, die wieder gegangen sind, stehen nicht im Export.

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Enthalten sind außerdem [JSZip](vendor/LIZENZ-JSZip.md) sowie die Schriften [Dela Gothic One](fonts/LIZENZ-Dela-Gothic-One.txt) und [Instrument Sans](fonts/LIZENZ-Instrument-Sans.txt) unter ihren eigenen Lizenzen.

Das hier ist ein privates Projekt. Es gehört nicht zu TikTok, Instagram oder Meta und wird nicht von ihnen unterstützt.
