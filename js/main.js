/* ==========================================================
   Seitenwechsel mit "Auflösen" (wie in Figma: Dissolve, 400 ms,
   Ease out). Beim Klick blendet die Seite erst aus, dann wird
   die neue Seite geladen und dort wieder eingeblendet.
   ========================================================== */
var FADE_MS = 400;

// Blendet die Seite aus und lädt danach die neue Seite.
// Steht ausserhalb der Klammer unten, damit auch die Würfel
// (weiter unten in dieser Datei) sie benutzen können.
function seiteWechseln(href) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.location.href = href;
    return;
  }
  document.body.classList.add('is-leaving');
  setTimeout(function () { window.location.href = href; }, FADE_MS);
}

(function () {
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;

    var href = link.getAttribute('href');
    // Nur interne Seiten-Links, keine Anker, kein neuer Tab
    if (!href || href.charAt(0) === '#' || link.target === '_blank' ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
        link.origin !== window.location.origin) return;

    e.preventDefault();
    seiteWechseln(link.href);
  });

  // Wenn man mit "Zurück" auf die Seite kommt, wieder einblenden
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) document.body.classList.remove('is-leaving');
  });
})();


/* ==========================================================
   Sprachwahl en / de
   Klick auf "en" oder "de" setzt <html lang="…">. Das CSS zeigt dann
   nur die Texte mit dieser Sprache. Die Wahl gilt auch
   auf den anderen Seiten, bis der Tab geschlossen wird (sessionStorage).
   Wer den Link neu öffnet, sieht zuerst Englisch.
   ========================================================== */
function istEnglisch() {
  return document.documentElement.lang === 'en';
}

(function () {
  var knoepfe = document.querySelectorAll('.sprachwahl button');

  function sprache(code) {
    document.documentElement.lang = code;
    knoepfe.forEach(function (k) {
      k.setAttribute('aria-pressed', k.dataset.sprache === code ? 'true' : 'false');
    });
  }

  sprache(istEnglisch() ? 'en' : 'de');   // Zustand aus dem <head> übernehmen

  knoepfe.forEach(function (k) {
    k.addEventListener('click', function () {
      sprache(k.dataset.sprache);
      try { sessionStorage.setItem('sprache', k.dataset.sprache); } catch (e) {}
    });
  });
})();


/* ==========================================================
   Würfel auf der Startseite
   Mit der Maus (oder dem Finger) ziehen = Würfel drehen.
   Kurz klicken, ohne zu ziehen = Projektseite öffnen.
   Gibt es auf einer Seite keine Würfel, passiert hier nichts.
   ========================================================== */
// Automatische Drehung des Würfels in diesem Moment
function automatisch(wuerfel) {
  var stil = getComputedStyle(wuerfel);
  var m = new DOMMatrix();
  var teile = stil.rotate.split(' ');            // "none", "x 5deg" oder "1 0 0 5deg"
  if (stil.rotate !== 'none') {
    var achse = teile.length === 4 ? teile.slice(0, 3).map(Number)
      : { x: [1, 0, 0], y: [0, 1, 0] }[teile[0]] || [0, 0, 1];
    m.rotateAxisAngleSelf(achse[0], achse[1], achse[2], parseFloat(teile[teile.length - 1]));
  }
  return m.multiply(new DOMMatrix(stil.transform));
}

document.querySelectorAll('.wuerfel').forEach(function (wuerfel) {
  var drehung = wuerfel.querySelector('.wuerfel__drehung');
  var projektseite = wuerfel.dataset.projektseite;   // aus data-projektseite im HTML
  var ziehung = null;   // Angaben zur laufenden Bewegung, sonst null
  var GRAD_PRO_PX = 0.45;          // wie weit sich der Würfel pro Pixel Mausweg dreht
  var weiterTimer = null;          // startet die automatische Drehung wieder
  var PAUSE_NACH_DREHEN_MS = 500;  // so lange bleibt der Würfel nach dem Loslassen stehen

  if (!drehung) return;

  // Dreht den Würfel in die Richtung, in die die Maus zieht, egal welche Seite gerade vorne ist
  function ziehen(dx, dy) {
    var auto = automatisch(wuerfel);
    var zug = new DOMMatrix().rotateAxisAngle(-dy, dx, 0, Math.hypot(dx, dy) * GRAD_PRO_PX);
    drehung.style.transform = auto.inverse().multiply(zug).multiply(auto)
      .multiply(new DOMMatrix(getComputedStyle(drehung).transform)).toString();
  }

  wuerfel.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    // Dreht er sich gerade noch zurück: genau so festhalten
    drehung.style.transform = getComputedStyle(drehung).transform;
    wuerfel.classList.remove('wuerfel--ausrichten');

    ziehung = {
      id: e.pointerId,
      startX: e.clientX, startY: e.clientY,
      letzteX: e.clientX, letzteY: e.clientY,
      hatGezogen: false,
      // Angeklickte Würfelseite mit eigenem Link, sonst der ganze Würfel
      ziel: e.target.closest('[data-projektseite]')
    };
    clearTimeout(weiterTimer);                  // neu angefasst: Pause neu beginnen
    wuerfel.classList.add('wuerfel--ziehen');   // hält die automatische Drehung an
    // Der Würfel bekommt die Mausbewegungen auch dann,
    // wenn die Maus beim Ziehen über den Rand hinausfährt.
    wuerfel.setPointerCapture(e.pointerId);
  });

  wuerfel.addEventListener('pointermove', function (e) {
    if (!ziehung || e.pointerId !== ziehung.id) return;

    // Erst ab 5 px Bewegung zählt es als Ziehen. Kleines Zittern
    // beim Klicken soll den Klick nicht verhindern.
    if (!ziehung.hatGezogen) {
      if (Math.hypot(e.clientX - ziehung.startX, e.clientY - ziehung.startY) <= 5) {
        ziehung.letzteX = e.clientX;
        ziehung.letzteY = e.clientY;
        return;
      }
      ziehung.hatGezogen = true;
    }

    ziehen(e.clientX - ziehung.letzteX, e.clientY - ziehung.letzteY);
    ziehung.letzteX = e.clientX;
    ziehung.letzteY = e.clientY;
  });

  function ziehungBeenden(e) {
    if (!ziehung || e.pointerId !== ziehung.id) return;

    var warKlick = e.type === 'pointerup' && !ziehung.hatGezogen;
    var hatGezogen = ziehung.hatGezogen;
    var ziel = ziehung.ziel;
    ziehung = null;
    wuerfel.classList.remove('wuerfel--ziehen');

    var link = (ziel && ziel.dataset.projektseite) || projektseite;
    if (warKlick && link) {
      seiteWechseln(link);
      return;
    }

    // Wurde der Würfel von Hand gedreht, bleibt er eine halbe Sekunde genau so
    // stehen, wie man ihn losgelassen hat. Danach dreht er sich weiter.
    if (hatGezogen) {
      wuerfel.classList.add('wuerfel--angehalten');
      clearTimeout(weiterTimer);
      weiterTimer = setTimeout(function () {
        wuerfel.classList.remove('wuerfel--angehalten');
        // dreht sich weich zurück, damit die Bilder wieder gerade stehen
        wuerfel.classList.add('wuerfel--ausrichten');
        drehung.style.transform = 'matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)';
      }, PAUSE_NACH_DREHEN_MS);
    }
  }

  wuerfel.addEventListener('pointerup', ziehungBeenden);
  wuerfel.addEventListener('pointercancel', ziehungBeenden);
  wuerfel.addEventListener('lostpointercapture', ziehungBeenden);

  // Bedienung mit der Tastatur: Tab wählt den Würfel, Enter öffnet das Projekt
  wuerfel.addEventListener('keydown', function (e) {
    if (projektseite && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      seiteWechseln(projektseite);
    }
  });
});


/* ==========================================================
   Welcher Würfel ist gross?
   - Sobald die Maus einen Würfel nur leicht berührt, wächst er.
   - Er bleibt gross, solange die Maus in seiner Nähe ist. Die Flächen sind
     fest und hängen nicht von der Drehung ab: So zuckt nichts, wenn die Maus
     am Rand ein bisschen wackelt.
   - Richtung anderer Würfel: wechselt direkt, auch wo sie sich überlappen.
   ========================================================== */
(function () {
  var raster = document.querySelector('.wuerfel-raster');
  if (!raster) return;
  var szenen = Array.from(raster.querySelectorAll('.wuerfel-szene'));
  var SPIELRAUM = 60;         // px über die Mitte hinaus, bevor es zum anderen wechselt
  var LOSLASSEN_MS = 120;     // so lange muss die Maus weg sein, bis der Würfel zurückfedert
  var aktiv = null;
  var timer = null;

  function setzen(szene) {
    clearTimeout(timer);
    timer = null;
    if (szene === aktiv) return;
    if (aktiv) aktiv.classList.remove('ist-aktiv');
    if (szene) szene.classList.add('ist-aktiv');
    aktiv = szene;
  }

  // Abstand der Maus zur Würfelmitte, gemessen an der Würfelgrösse in Ruhe.
  // offset… ignoriert die Vergrösserung, darum bleibt die Fläche immer gleich.
  function lage(szene, e) {
    var r = raster.getBoundingClientRect();
    var stil = getComputedStyle(szene);
    var x = e.clientX - (r.left + szene.offsetLeft - raster.offsetLeft + szene.offsetWidth / 2);
    var y = e.clientY - (r.top + szene.offsetTop - raster.offsetTop + szene.offsetHeight / 2);
    var groesse = szene.querySelector('.wuerfel').offsetWidth;
    var gross = parseFloat(stil.getPropertyValue('--gross')) || 1.6;
    var versatz = (parseFloat(stil.getPropertyValue('--zur-mitte')) || 0) * window.innerWidth / 100;
    function im(dx, halb) { return Math.abs(x - dx) < halb * groesse && Math.abs(y) < halb * groesse; }
    return {
      szene: szene,
      abstand: Math.hypot(x, y),
      beruehrt: im(0, .68),                               // Würfel in Ruhe, plus ein paar px
      nahe: im(0, .9) || im(versatz, .65 * gross + .05)   // ruhender oder vergrösserter Würfel
    };
  }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || raster.querySelector('.wuerfel--ziehen')) return;
    if (e.target.closest('a, button, .num-nav')) { setzen(null); return; }

    var lagen = szenen.map(function (s) { return lage(s, e); });
    var ziel = lagen.reduce(function (a, b) { return b.abstand < a.abstand ? b : a; });
    var jetzt = lagen.find(function (l) { return l.szene === aktiv; });
    // Der grosse Würfel behält die Maus, bis sie deutlich näher beim anderen ist
    if (jetzt && jetzt.abstand - ziel.abstand < 2 * SPIELRAUM) ziel = jetzt;

    if (ziel.beruehrt || e.target.closest('.wuerfel') || (aktiv && ziel.nahe)) {
      setzen(ziel.szene);
    } else if (aktiv && !timer) {
      timer = setTimeout(function () { setzen(null); }, LOSLASSEN_MS);
    }
  });
  document.documentElement.addEventListener('mouseleave', function () { setzen(null); });
})();


/* ==========================================================
   Maus-Anzeiger
   - Normalerweise: ein kleiner drehender 3D-Würfel, der der Maus leicht
     verzögert folgt. Beim Bewegen fliegen ihm gleiche, immer kleinere
     Würfel nach, in einer Reihe, aber nur wenn sie schnell ist.
     Steht die Maus, fliegen sie in den Maus-Würfel zurück.
   - Über den Nummern: eine Pille mit dem Projekttitel (data-titel).
     Die Pille liegt links von der Maus, damit sie am rechten Rand
     nicht abgeschnitten wird.
   ========================================================== */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Wie stark der Würfel hinterherhinkt: 1 = sofort, kleiner = träger
  var FOLGEN_PUNKT = 0.35;
  // Die Würfel dahinter:
  // groesse: 1 = wie der Maus-Würfel / abstand: zum Würfel davor in px
  // deckkraft: 1 = ganz deckend, kleiner = durchsichtiger
  // ab, voll: Tempo der Maus (px pro Bild), ab dem er losfliegt / ganz draussen ist
  var ECHOS = [
    { groesse: .83, deckkraft: .8, abstand: 16, ab: 12, voll: 17 },
    { groesse: .64, deckkraft: .6, abstand: 13, ab: 14, voll: 20 },
    { groesse: .49, deckkraft: .4, abstand: 10, ab: 17, voll: 24 },
    // nur bei vollem Tempo:
    { groesse: .41, deckkraft: .33, abstand: 9, ab: 32, voll: 44 },
    { groesse: .34, deckkraft: .27, abstand: 8, ab: 37, voll: 50 },
    { groesse: .28, deckkraft: .21, abstand: 7, ab: 42, voll: 56 }
  ];
  // Bei vollem Tempo zieht sich der Schweif auseinander (Abstände bis 2,8-mal so gross)
  var DEHNUNG = { ab: 30, voll: 65, mal: 2.8 };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    FOLGEN_PUNKT = 1;
    ECHOS = [];
  }

  function element(klasse) {
    var el = document.createElement('div');
    el.className = klasse;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  }
  // Jeder Würfel besteht aus sechs Seiten und dreht sich wie die grossen
  function miniWuerfel() {
    var el = element('cursor-punkt');
    el.innerHTML = '<div class="mini-wuerfel">' +
      ['vorn', 'hinten', 'rechts', 'links', 'oben', 'unten'].map(function (seite) {
        return '<span class="mini-wuerfel__seite mini-wuerfel__seite--' + seite + '"></span>';
      }).join('') + '</div>';
    return el;
  }
  // Der kleinste Würfel kommt zuerst ins HTML: So liegt er ganz hinten
  var echos = ECHOS.slice().reverse().map(function (echo) {
    var el = miniWuerfel();
    el.style.transition = 'none';   // kein Ein- und Ausblenden: er fliegt heraus und wieder hinein
    return { el: el, art: echo, x: -100, y: -100 };
  }).reverse();
  var zuletztBewegt = 0;
  var spur = [];                    // Weg des Maus-Würfels, neuester Punkt zuerst
  var letztesBild = 0;
  var tempo = 0;                    // geglättetes Tempo der Maus
  var kette = 0;                    // 1 = Maus bewegt sich, 0 = alle Würfel sind zurück
  var punkt = miniWuerfel();
  var pille = element('cursor-titel');

  var maus = { x: -100, y: -100 };
  var p = { x: -100, y: -100 };
  var imFenster = false;
  var aufNummer = false;

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    zuletztBewegt = performance.now();
    maus.x = e.clientX;
    maus.y = e.clientY;
    if (!imFenster) {             // erster Kontakt: nicht von der Ecke her einfliegen
      p.x = maus.x;
      p.y = maus.y;
      spur = [];
      imFenster = true;
    }

    var nummer = e.target.closest && e.target.closest('.num-nav a[data-titel]');

    // Liegt unter der Nummer gerade der Bereich mit weissem Hintergrund,
    // wird die Titel-Pille schwarz (50 % transparent).
    var aufHell = !!nummer && document.elementsFromPoint(e.clientX, e.clientY)
      .some(function (el) { return el.closest('.gallery--light'); });
    pille.classList.toggle('auf-hell', aufHell);
    aufNummer = !!nummer;
    var titel = nummer && ((istEnglisch() && nummer.dataset.titelEn) || nummer.dataset.titel);
    if (titel && pille.textContent !== titel) pille.textContent = titel;
    pille.style.transform =
      'translate(' + maus.x + 'px, ' + maus.y + 'px) translate(-100%, -50%)';
    sichtbarkeit();
  });

  function sichtbarkeit() {
    pille.classList.toggle('is-sichtbar', imFenster && aufNummer);
    punkt.classList.toggle('is-sichtbar', imFenster && !aufNummer);
  }

  document.documentElement.addEventListener('mouseleave', function () {
    imFenster = false;
    sichtbarkeit();
  });

  // 01 London: Jedes Mal, wenn eine silberne Seite (vorn/hinten) auftaucht,
  // schiesst ein feiner Lichtstrahl in ihre Richtung und verliert sich in der Ferne.
  var strahl = document.body.classList.contains('page-lnd') &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches && element('cursor-strahl');
  var mini = punkt.firstChild;
  var silberSeite = 0;            // 1 = vorn, -1 = hinten, 0 = keine gut sichtbar
  function lichtstrahl() {
    strahl.style.transform = 'translate(' + p.x + 'px, ' + p.y + 'px)';
    var m = new DOMMatrix(getComputedStyle(mini).transform);   // m31–m33: wohin die Vorderseite zeigt
    var seite = Math.abs(m.m33) > .35 ? Math.sign(m.m33) : 0;
    if (seite === silberSeite) return;
    silberSeite = seite;
    if (!seite || !imFenster || aufNummer) return;
    var dreh = 'rotate(' + Math.atan2(m.m32 * seite, m.m31 * seite) + 'rad) ';
    var licht = document.createElement('span');
    strahl.appendChild(licht);
    licht.animate([
      { transform: dreh + 'scaleX(0)',   opacity: 0 },
      { transform: dreh + 'scaleX(.55)', opacity: 1, offset: .2 },
      { transform: dreh + 'scaleX(1)',   opacity: 0 }
    ], { duration: 1300, easing: 'cubic-bezier(.2, .7, .3, 1)' }).onfinish = function () { licht.remove(); };
  }

  // Bewegt die Würfel hinter der Maus. wegX/wegY: Weg des Maus-Würfels seit dem letzten Bild
  function schweif(wegX, wegY) {
    var jetzt = performance.now();
    var f = Math.min(2, Math.max(.2, (jetzt - letztesBild) / 16.7));   // gleich schnell auf jedem Bildschirm
    letztesBild = jetzt;
    function naehern(wert, ziel, rate) { return wert + (ziel - wert) * (1 - Math.pow(1 - rate, f)); }

    var schnell = Math.hypot(wegX, wegY) / f;
    tempo = naehern(tempo, schnell, schnell > tempo ? .2 : .1);
    kette = naehern(kette, jetzt - zuletztBewegt < 50 ? 1 : 0, .24);

    function anteil(ab, voll) {     // 0 bis 1, weich: wie weit das Tempo zwischen ab und voll liegt
      var t = Math.min(1, Math.max(0, (tempo - ab) / (voll - ab)));
      return t * t * (3 - 2 * t);
    }
    var gedehnt = 1 + (DEHNUNG.mal - 1) * anteil(DEHNUNG.ab, DEHNUNG.voll);

    // Weg merken. Die Würfel fahren genau darauf, darum bleiben sie immer in einer Reihe
    if (!spur.length || Math.hypot(wegX, wegY) > .01) spur.unshift({ x: p.x, y: p.y });
    if (spur.length > 400) spur.pop();

    var i = 0;                      // Stelle auf dem Weg
    var bis = 0;                    // Weglänge bis zu dieser Stelle
    var ziel = 0;                   // Weglänge bis zum nächsten Würfel
    echos.forEach(function (echo) {
      var art = echo.art;
      var laenge = art.abstand * gedehnt * anteil(art.ab, art.voll) * kette;   // 0 = steckt im Würfel davor
      ziel += laenge;
      var stueck = 0;
      while (i < spur.length - 1) {
        stueck = Math.hypot(spur[i + 1].x - spur[i].x, spur[i + 1].y - spur[i].y);
        if (bis + stueck >= ziel) break;
        bis += stueck;
        i++;
      }
      var von = spur[i], nach = spur[i + 1] || von;
      var t = stueck && nach !== von ? (ziel - bis) / stueck : 0;
      echo.x = von.x + (nach.x - von.x) * t;
      echo.y = von.y + (nach.y - von.y) * t;
      echo.el.style.transform = 'translate(' + echo.x + 'px, ' + echo.y + 'px) translate(-50%, -50%) scale(' + art.groesse + ')';
      // Erst unsichtbar, wenn er ganz im Würfel davor verschwunden ist
      echo.el.style.opacity = laenge > 1 && imFenster && !aufNummer ? art.deckkraft : 0;
    });
  }

  function bild() {
    var altX = p.x, altY = p.y;
    p.x += (maus.x - p.x) * FOLGEN_PUNKT;
    p.y += (maus.y - p.y) * FOLGEN_PUNKT;
    punkt.style.transform = 'translate(' + p.x + 'px, ' + p.y + 'px) translate(-50%, -50%)';
    schweif(p.x - altX, p.y - altY);
    if (strahl) lichtstrahl();
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
})();


/* ==========================================================
   Aktuelle Nummer bleibt grün, auch über dem weissen Bereich
   Die Nummern-Navigation nutzt "difference" (weiss auf Schwarz,
   schwarz auf Weiss). Damit die grüne Nummer auf Weiss nicht lila
   wird, färbt sie ein Verlauf dort in der Gegenfarbe ein.
   ========================================================== */
(function () {
  var nummer = document.querySelector('.num-nav [aria-current="page"]');
  var hell = document.querySelectorAll('.gallery--light');
  if (!nummer || !hell.length) return;

  var GRUEN = '#40ff00';
  var GEGENFARBE = '#bf00ff';   // 255 minus Grün: ergibt auf Weiss wieder Grün
  var geplant = false;

  function aktualisieren() {
    geplant = false;
    var n = nummer.getBoundingClientRect();
    var stopps = [];
    hell.forEach(function (bereich) {
      var b = bereich.getBoundingClientRect();
      var oben = Math.max(0, Math.min(n.height, b.top - n.top));
      var unten = Math.max(0, Math.min(n.height, b.bottom - n.top));
      if (unten > oben) stopps.push([oben, unten]);
    });
    if (!stopps.length) {
      nummer.classList.remove('ueber-hell');
      return;
    }
    var teile = [], pos = 0;
    stopps.forEach(function (s) {
      teile.push(GRUEN + ' ' + pos + 'px ' + s[0] + 'px', GEGENFARBE + ' ' + s[0] + 'px ' + s[1] + 'px');
      pos = s[1];
    });
    teile.push(GRUEN + ' ' + pos + 'px');
    nummer.style.setProperty('--nummer-verlauf', 'linear-gradient(to bottom, ' + teile.join(', ') + ')');
    nummer.classList.add('ueber-hell');
  }

  function planen() {
    if (!geplant) { geplant = true; requestAnimationFrame(aktualisieren); }
  }
  window.addEventListener('scroll', planen, { passive: true });
  window.addEventListener('resize', planen);
  aktualisieren();
})();


/* ==========================================================
   Videos auf den Projektseiten
   Die Videos sind gross. Darum lädt ein Video erst, wenn es
   fast im Bild ist (data-src -> src), und es spielt nur, solange
   man es sieht. Bis dahin ist das Vorschaubild (poster) zu sehen.
   ========================================================== */
(function () {
  var videos = document.querySelectorAll('video.lazy-video');
  if (!videos.length) return;
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function laden(v) {
    if (v.dataset.src && !v.src) { v.src = v.dataset.src; }
  }
  if (!('IntersectionObserver' in window)) {
    videos.forEach(function (v) { laden(v); if (!ruhig) v.play().catch(function () {}); });
    return;
  }
  var beobachter = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        laden(v);
        if (!ruhig) v.play().catch(function () {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, { rootMargin: '400px 0px' });
  videos.forEach(function (v) { beobachter.observe(v); });
})();

/* ---------- Startseite: Hinweis wie mit einer Schreibmaschine tippen ---------- */
(function () {
  var hinweis = document.querySelector('.tipp-hinweis');
  if (!hinweis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var START = 600;   // Pause nach dem Öffnen der Seite (ms)
  var TEMPO = 28;     // Zeit pro Buchstabe (ms), leicht unregelmässig wie beim Tippen

  var zeilen = hinweis.innerHTML.split('<br>');   // jede Zeile wird nacheinander getippt
  hinweis.setAttribute('aria-label', zeilen.join(', '));
  hinweis.textContent = '';
  // Alle Buchstaben stehen schon unsichtbar da, so verschiebt sich beim Tippen nichts
  var buchstaben = [];
  zeilen.forEach(function (zeile, nr) {
    if (nr > 0) hinweis.appendChild(document.createElement('br'));
    zeile.split('').forEach(function (zeichen) {
      var span = document.createElement('span');
      span.setAttribute('aria-hidden', 'true');
      span.textContent = zeichen;
      hinweis.appendChild(span);
      buchstaben.push(span);
    });
  });

  var i = 0;
  setTimeout(function tippen() {
    buchstaben[i++].classList.add('is-getippt');
    if (i < buchstaben.length) setTimeout(tippen, TEMPO * (0.6 + Math.random() * 0.9));
  }, START);
})();
