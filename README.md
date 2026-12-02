# Portfolio Fiona Soland

## Öffnen
Ordner in VS Code öffnen und `index.html` im Browser anschauen, am besten mit der Erweiterung **Live Server** (Rechtsklick auf `index.html` → «Open with Live Server»).

## Aufbau
```
index.html              Hauptseite mit den Würfeln
chum-au-mit.html        01
font-blocker.html       02
lnd-kassenzettel.html   03
corporate-design.html   04
moins-de-7.html         05
nachklang.html          06
schriftfamilie.html     07
japanmesser.html        08
css/style.css           alle Gestaltung
js/main.js              Überblenden beim Seitenwechsel (400 ms, Ease out)
img/                    alle Bilder
fonts/                  hier Rigid Square und DIN ablegen (siehe unten)
```

## Neue Projektseite hinzufügen (z. B. 09)
1. Eine bestehende Seite kopieren, z. B. `japanmesser.html` → `projekt-09.html`.
2. Darin ändern: `<title>`, `<h1 class="intro__title">`, den Text in `intro__lead`, die Angaben in `intro__meta`.
3. Bilder in `img/` legen und die `<figure class="shot">`-Zeilen anpassen:
   - `--w` = Breite des Bildes in Figma (px)
   - `--x` = Abstand von links in Figma (px), bzw. vom Bild davor in derselben Zeile
   - `--gap` bei `<div class="row">` = Abstand zum Bild darüber (px)
4. In **allen** HTML-Dateien in der `num-nav` die Zeile
   `<span class="is-empty">09</span>` ersetzen durch
   `<a href="projekt-09.html" title="Name">09</a>`.
5. Auf der neuen Seite bei diesem Link `aria-current="page"` ergänzen (unterstreicht die Nummer).

## Würfel auf der Hauptseite
In `index.html` ist jeder Würfel ein `<div class="wuerfel" data-projektseite="...">` mit sechs Seiten (`wuerfel__seite--vorn`, `--rechts`, `--hinten`, `--links`, `--oben`, `--unten`). `data-projektseite` bestimmt, zu welcher Projektseite der Klick führt. Ziehen dreht den Würfel, ein kurzer Klick öffnet das Projekt. Die Steuerung steht in `js/main.js`, die Gestaltung in `css/style.css` (Abschnitt «HAUPTSEITE»). Würfelbilder liegen in `img/`, das Video in `videos/`.

## Schriften
- **Plus Jakarta Sans** wird automatisch von Google Fonts geladen.
- **Rigid Square** und **DIN** sind lizenzierte Schriften. Auf deinem Mac werden sie angezeigt, wenn sie installiert sind. Für die Online-Version die Webfont-Dateien als `fonts/RigidSquare-Regular.woff2` und `fonts/DIN-Regular.woff2` ablegen (Lizenz prüfen).

## Noch offen
- «about»-Seite (Link zeigt noch auf `#`)
- Projekte 09–12
- Animationen/Videos sind als Standbild eingebaut (z. B. Chum au mit, Nachklang). Für ein Video: `<img ...>` ersetzen durch `<video src="img/datei.mp4" autoplay muted loop playsinline></video>`.
