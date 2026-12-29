// Hauptmenü: Auswahl zwischen TikTok und Instagram
{
  const $ = (i) => document.getElementById(i);
  const lesen = (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    setzen = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
    };
  const TEXT = {
    de: {
      titel: 'Welches Wrapped willst du?',
      tiktok: 'Videos, Stunden und gescrollte Kilometer',
      instagram: 'Likes, Nachrichten und deine Leute',
      lokal: 'Läuft auf deinem Gerät. Nichts wird hochgeladen.',
      privat: 'Privates Projekt, gehört nicht zu TikTok, Instagram oder Meta.',
      fertig: (j) => `Dein ${j} ansehen`,
      sprache: 'In English',
      an: 'Streamer: an',
      install: 'App installieren',
      ios: 'Als App installieren: in Safari auf Teilen tippen, dann auf „Zum Home-Bildschirm“.',
    },
    en: {
      titel: 'Which Wrapped do you want?',
      tiktok: 'Videos, hours and distance scrolled',
      instagram: 'Likes, messages and your people',
      lokal: 'Runs on your device. Nothing gets uploaded.',
      privat: 'Private project, not affiliated with TikTok, Instagram or Meta.',
      fertig: (j) => `See your ${j}`,
      sprache: 'Auf Deutsch',
      an: 'Streamer: on',
      install: 'Install the app',
      ios: 'To install: tap Share in Safari, then Add to Home Screen.',
    },
  };
  let lang = lesen('tt-wrapped-sprache') == 'en' ? 'en' : 'de',
    frage = null;
  // Schon ausgewertet? Das steht nur im Sitzungsspeicher dieses Fensters.
  const jahr = (app) => {
    try {
      return JSON.parse(sessionStorage.getItem('wrapped-' + app))?.jahr;
    } catch {
      return null;
    }
  };
  function zeige() {
    const t = TEXT[lang],
      an = lesen('tt-wrapped-streamer') == '1',
      app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
      ios =
        /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1);
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = t[e.dataset.t]));
    document.querySelectorAll('[data-f]').forEach((e) => {
      const j = jahr(e.dataset.f);
      e.textContent = j ? t.fertig(j) : '';
    });
    $('sprache').textContent = t.sprache;
    $('streamer').textContent = an ? t.an : 'Streamer';
    $('streamer').setAttribute('aria-pressed', an);
    $('install').textContent = t.install;
    $('install').hidden = !frage || app;
    $('ios').textContent = t.ios;
    $('ios').hidden = !ios || app;
  }
  $('sprache').addEventListener('click', () => {
    lang = lang == 'de' ? 'en' : 'de';
    setzen('tt-wrapped-sprache', lang);
    zeige();
  });
  $('streamer').addEventListener('click', () => {
    setzen('tt-wrapped-streamer', lesen('tt-wrapped-streamer') == '1' ? '0' : '1');
    zeige();
  });
  $('install').addEventListener('click', () => {
    frage?.prompt();
    frage = null;
    zeige();
  });
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    frage = e;
    zeige();
  });
  // Auch nach „Zurück“ den aktuellen Stand zeigen
  addEventListener('pageshow', zeige);

  // Zeichnungen
  const R = (x, y, w, h, c, o = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${o}/>`;
  const katze = (x, y, k, c, a) =>
    `<g class="katze"><g transform="translate(${x} ${y})scale(${k})"><path d="M27-3c16 3 20-10 12-19" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M2 0c-2-14 1-21 5-26-5-5-6-11-4-20l7 5h8l7-5c2 9 1 15-4 20 7 5 11 14 10 26z" fill="${c}"/><circle cx="10" cy="-34" r="1.9" fill="${a}"/><circle cx="19" cy="-34" r="1.9" fill="${a}"/></g></g>`;
  const sonne = (x, y, r, c) =>
    [2.1, 1.55, 1]
      .map((k, i) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}" opacity="${[0.25, 0.45, 1][i]}"/>`)
      .join('');
  let m = sonne(338, 26, 20, '#ffdf4d') + katze(262, 74, 1.35, '#171c4d', '#ffdf4d');
  const rot = ['#cf3527', '#e0594a', '#b62a1d', '#fbb5a6', '#ee7f6b'];
  // Treppenförmig ansteigend, damit links Platz für den Text bleibt
  for (let r = 0; r < 6; r++)
    for (let c = -30 + Math.round(r * 1.2 + 32); c < 12; c++) {
      const x = c * 38 - (r % 2 ? 19 : 0),
        y = 154 - r * 16;
      m +=
        R(x, y, 36.5, 14.5, rot[(c * 3 + r * 2 + 90) % 5], 'rx="1.5"') +
        R(x, y, 36.5, 3.5, '#fff', 'opacity=".3"');
    }
  $('mauer').innerHTML = m;
  let f = sonne(330, 22, 20, '#ff7f95') + katze(258, 65, 1.35, '#3a1248', '#ffb84d');
  const bunt = ['#ffb84d', '#a5e3d8', '#ffb8d2', '#ff8552', '#b98ad8'];
  for (let r = 0; r < 3; r++)
    for (let c = 1 + r * 2; c < 12; c++) {
      const x = c * 36,
        y = 134 - r * 35,
        w = ((c * 37 + r * 53) % 7) - 3;
      f += `<g transform="rotate(${w} ${x + 17} ${y + 17})">${R(x, y, 34, 34, '#fff', 'rx="1.5"')}${R(x + 3, y + 3, 28, 28, bunt[(c * 2 + r * 3) % 5])}<circle cx="${x + 23}" cy="${y + 11}" r="4" fill="#fff" opacity=".8"/><path d="M${x + 3} ${y + 31}v-9l9-7 8 8 5-4 6 6v6z" fill="#3a1248" opacity=".3"/></g>`;
    }
  $('fotos').innerHTML = f;

  zeige();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
