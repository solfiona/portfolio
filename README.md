# Portfolio Fiona Soland

## Öffnen
Ordner in VS Code öffnen und `index.html` im Browser anschauen, am besten mit der Erweiterung **Live Server** (Rechtsklick auf `index.html` → «Open with Live Server»).

## Aufbau
```
index.html              Hauptseite mit den Würfeln
lnd-kassenzettel.html   01
chum-au-mit.html        02
nachklang.html          03
moins-de-7.html         04
font-blocker.html       05
schriftfamilie.html     06
corporate-design.html   07
illustration.html       08
bilderarchiv.html       09
about.html              10 (auch «über» in der Kopfzeile)
css/style.css           alle Gestaltung
js/main.js              Überblenden beim Seitenwechsel, Würfel, Maus, Videos
img/<projekt>/          Bilder der Projektseiten (WebP, schon richtig zugeschnitten)
videos/<projekt>/       Videos der Projektseiten (+ Vorschaubild *-poster.webp)
img/, videos/           Bilder und Videos der Hauptseite (Würfel)
fonts/                  hier Rigid Square und DIN ablegen (siehe unten)
```

## Projektseiten
Die Seiten folgen dem Figma-Layout: alle Bilder mittig untereinander, 120 px Abstand,
Bilder nebeneinander in einer `<div class="stack__row">`. Unten folgt der weisse
Bereich «Process».

Ein Bild sieht so aus:
`<figure class="tile" style="--w:913; --h:1283;"><img src="img/lnd-kassenzettel/02.webp" ...></figure>`
- `--w` / `--h` = Breite und Höhe des Bildes in Figma (px)
- Bild austauschen: neue Datei unter demselben Namen speichern (am besten schon im
  richtigen Seitenverhältnis zugeschnitten), sonst wird es mittig zugeschnitten.

Videos laden erst, wenn man in ihre Nähe scrollt (`data-src` statt `src`).

## Neue Projektseite hinzufügen (z. B. 10)
1. Eine bestehende Seite kopieren, z. B. `illustration.html` → `neues-projekt.html`.
2. Darin ändern: `<title>`, `<h1 class="intro__title">`, die Texte in `intro__sub`,
   `intro__lead` und `intro__meta`.
3. Bilder in `img/<projekt>/` legen und die `<figure class="tile">`-Zeilen anpassen.
4. In **allen** HTML-Dateien in der `num-nav` die Zeile
   `<span class="is-empty">10</span>` ersetzen durch
   `<a href="neues-projekt.html" data-titel="Neues Projekt" aria-label="Neues Projekt">10</a>`.
5. Auf der neuen Seite bei diesem Link `aria-current="page"` ergänzen (Nummer wird grün).

## Würfel auf der Hauptseite
In `index.html` ist jeder Würfel ein `<div class="wuerfel" data-projektseite="...">` mit sechs Seiten (`wuerfel__seite--vorn`, `--rechts`, `--hinten`, `--links`, `--oben`, `--unten`). `data-projektseite` bestimmt, zu welcher Projektseite der Klick führt. Ziehen dreht den Würfel, ein kurzer Klick öffnet das Projekt. Die Steuerung steht in `js/main.js`, die Gestaltung in `css/style.css` (Abschnitt «HAUPTSEITE»). Würfelbilder liegen in `img/`, das Video in `videos/`.

## Schriften
- **Plus Jakarta Sans** wird automatisch von Google Fonts geladen.
- **Rigid Square** und **DIN** sind lizenzierte Schriften. Auf deinem Mac werden sie angezeigt, wenn sie installiert sind. Für die Online-Version die Webfont-Dateien als `fonts/RigidSquare-Regular.woff2` und `fonts/DIN-Regular.woff2` ablegen (Lizenz prüfen).

## Noch offen
- Animationen/Videos sind als Standbild eingebaut (z. B. Chum au mit, Nachklang). Für ein Video: `<img ...>` ersetzen durch `<video src="img/datei.mp4" autoplay muted loop playsinline></video>`.
