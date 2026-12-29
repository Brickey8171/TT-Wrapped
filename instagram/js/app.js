// Oberfläche von Instagram Wrapped: Startseite, Import, Karten und Bild
{
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
    N = (n) => Math.round(n).toLocaleString(lang == 'de' ? 'de-DE' : 'en-GB');
  let lang = (() => {
    try {
      const l = localStorage.getItem('tt-wrapped-sprache');
      if (l) return l;
    } catch {}
    return 'de';
  })();
  const tr = (en, de) => (lang == 'de' ? de : en),
    LOC = () => (lang == 'de' ? (/^de-/i.test(navigator.language) ? navigator.language : 'de-DE') : 'en-GB');
  const PL = {
    like: ['Like', 'Likes'],
    day: ['Tag', 'Tage'],
    message: ['Nachricht', 'Nachrichten'],
    comment: ['Kommentar', 'Kommentare'],
    post: ['Beitrag', 'Beiträge'],
    minute: ['Minute', 'Minuten'],
    action: ['Aktion', 'Aktionen'],
  };
  const toggle = () => `<button class="lite" data-lang>${tr('Auf Deutsch', 'In English')}</button>`;
  const { umschalter, merken, holen, vergessen } = gemeinsam('instagram');
  let fertig = {}; // Auswertung pro Jahr
  let S = null,
    hide = (() => {
      try {
        return localStorage.getItem('tt-wrapped-streamer') == '1';
      } catch {
        return false;
      }
    })(),
    cur = 0,
    io;
  const day = (i, w) =>
    new Date(S.year, 0, 1 + i).toLocaleDateString(LOC(), {
      day: 'numeric',
      month: 'long',
      ...(w ? { weekday: 'long' } : {}),
    });
  // Streamer-Modus: blendet alle Nutzernamen aus, auch den eigenen
  const PUNKTE = '•••••',
    ich = () => (hide ? '' : S.name),
    mask = (t) => {
      if (!hide) return String(t);
      let r = String(t).replace(/@[\p{L}\d._]+/gu, '@' + PUNKTE);
      for (const n of S?.namen || [])
        r = r.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), PUNKTE);
      return r;
    },
    txt = (t) => esc(mask(t)),
    streamer = () =>
      `<button class="lite streamer" data-hide aria-pressed="${hide}">${ic(I.eye)}${hide ? tr('Streamer: on', 'Streamer: an') : 'Streamer'}</button>`;
  const at = (h) => '@' + (hide ? PUNKTE : esc(h)),
    pl = (n, w) => (lang == 'de' ? `${N(n)} ${PL[w][n == 1 ? 0 : 1]}` : `${N(n)} ${w}${n == 1 ? '' : 's'}`);
  // Zeichnen
  const INK = '#3a1248',
    RED = '#d92b52',
    SKY = '#a5e3d8',
    PINK = '#ffb8d2',
    SUN = '#ffb84d';
  const R = (x, y, w, h, c, o = '') =>
    `<rect x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" fill="${c}" ${o}/>`;
  const T = (x, y, s, z = 15, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${s}</text>`;
  const ground = (y, c) => R(-3000, y, 7000, 3000, c);
  const cloud = (x, y, k = 1, c = '#fff') =>
    `<path transform="translate(${x} ${y})scale(${k})" fill="${c}" d="M0 30a15 15 0 0 1 9-28 24 24 0 0 1 44-4 19 19 0 0 1 31 12 12 12 0 0 1-2 20z"/>`;
  const rings = (x, y, r, c) =>
    [2.1, 1.55, 1]
      .map((k, i) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}" opacity="${[0.25, 0.45, 1][i]}"/>`)
      .join('');
  const cat = (x, y, k = 1) =>
    `<g transform="translate(${x} ${y})scale(${k} ${Math.abs(k)})"><path d="M27-3c16 3 20-10 12-19" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M2 0c-2-14 1-21 5-26-5-5-6-11-4-20l7 5h8l7-5c2 9 1 15-4 20 7 5 11 14 10 26z" fill="${INK}"/><circle cx="10" cy="-34" r="1.9" fill="${SUN}"/><circle cx="19" cy="-34" r="1.9" fill="${SUN}"/></g>`;
  const scene = (id, label, h, mid) =>
    `<svg class="s" id="${id}" viewBox="0 0 400 420" preserveAspectRatio="xMidYM${mid ? 'id' : 'ax'} meet" role="img" aria-label="${esc(label)}">${h}</svg>`;
  // Ein kleines Foto: weißer Rand, Himmel, Sonne und Hügel
  const foto = (x, y, w, h, c, o = '') => {
    const m = Math.min(w, h) * 0.1,
      a = w - 2 * m,
      b = h - 2 * m;
    return `<g ${o}>${R(x, y, w, h, '#fff', 'rx="1.2"')}${R(x + m, y + m, a, b, c)}<circle cx="${(x + m + a * 0.72).toFixed(1)}" cy="${(y + m + b * 0.3).toFixed(1)}" r="${(b * 0.14).toFixed(1)}" fill="#fff" opacity=".75"/><path d="M${(x + m).toFixed(1)} ${(y + h - m).toFixed(1)}v${(-b * 0.3).toFixed(1)}l${(a * 0.3).toFixed(1)} ${(-b * 0.25).toFixed(1)} ${(a * 0.3).toFixed(1)} ${(b * 0.3).toFixed(1)} ${(a * 0.2).toFixed(1)} ${(-b * 0.15).toFixed(1)} ${(a * 0.2).toFixed(1)} ${(b * 0.2).toFixed(1)}v${(b * 0.2).toFixed(1)}z" fill="${INK}" opacity=".3"/></g>`;
  };
  const cols = ['#ffd7a8', '#ffb35c', '#ff8552', '#ee4b5a', '#b8236b', '#6b1a6e'];
  // Fotowand: ein Foto pro Tag, unten geht es los
  const wall = (D, base, anim, per = 20) => {
    const v = D.filter((n) => n).sort((a, b) => a - b),
      q = [0.15, 0.4, 0.7, 0.9, 0.98].map((p) => v[Math.floor(p * v.length)] || 0),
      sh = (n) => (n ? cols[q.filter((c) => n >= c).length] : '#e9dcec'),
      g = 372 / per;
    let h = '';
    for (let r = 0; r * per < D.length; r++) {
      h += `<g ${anim ? `class="lay" style="animation-delay:${r * 45}ms"` : ''}>`;
      for (let c = 0; c < per && r * per + c < D.length; c++) {
        const i = r * per + c,
          x = 14 + c * g,
          y = base - (r + 1) * g;
        h += foto(
          x,
          y,
          g - 1.3,
          g - 1.3,
          sh(D[i]),
          `data-i="${i}" transform="rotate(${((i * 37) % 7) - 3} ${(x + g / 2).toFixed(1)} ${(y + g / 2).toFixed(1)})"`,
        );
      }
      h += '</g>';
    }
    return h;
  };
  const sec = (c, t, s) => `<section class="${c}"><div class="t">${t}</div>${s}</section>`;
  const type = () => {
    const s = S,
      f = s.friend,
      k = s.dm?.sent || 0;
    if (s.posts?.post + s.posts?.reel >= 40)
      return [
        tr('The gallery', 'Die Galerie'),
        tr(
          `You put up ${N(s.posts.post + s.posts.reel)} posts and reels.`,
          `Du hast ${N(s.posts.post + s.posts.reel)} Beiträge und Reels aufgehängt.`,
        ),
      ];
    if (s.reels?.n >= 300)
      return [
        tr('The courier', 'Der Lieferdienst'),
        tr(
          `You sent ${N(s.reels.n)} posts and reels to other people.`,
          `Du hast ${N(s.reels.n)} Beiträge und Reels an andere geschickt.`,
        ),
      ];
    if (k > s.likes.n * 1.5 && k > 300)
      return [
        tr('The chatterbox', 'Die Plaudertasche'),
        tr('For you, Instagram is mostly a messenger.', 'Für dich ist Instagram vor allem ein Messenger.'),
      ];
    if (s.rausch?.n >= 80)
      return [
        tr('The quick draw', 'Der Schnellschuss'),
        tr(
          `${N(s.rausch.n)} likes in 10 minutes. Nobody is that fast.`,
          `${N(s.rausch.n)} Likes in 10 Minuten. Das muss man erst einmal schaffen.`,
        ),
      ];
    if (s.posts?.story >= 100)
      return [
        tr('The storyteller', 'Die Erzählstimme'),
        tr(`You told ${N(s.posts.story)} stories.`, `Du hast ${N(s.posts.story)} Storys erzählt.`),
      ];
    if (s.hours.slice(0, 5).reduce((x, y) => x + y, 0) / s.total > 0.15)
      return [
        tr('The night shift', 'Die Nachtschicht'),
        tr(
          'A good part of your year happened after midnight.',
          'Ein guter Teil deines Jahres lief nach Mitternacht.',
        ),
      ];
    if (s.saved >= 200)
      return [
        tr('The collector', 'Die Sammelmappe'),
        tr(
          `You kept ${N(s.saved)} posts for later.`,
          `Du hast ${N(s.saved)} Beiträge für später aufgehoben.`,
        ),
      ];
    if (s.likes.n / s.span > 5)
      return [
        tr('The big heart', 'Das große Herz'),
        tr(
          `You gave away about ${N(s.likes.n / s.span)} likes a day.`,
          `Du hast rund ${N(s.likes.n / s.span)} Likes am Tag verteilt.`,
        ),
      ];
    return [
      tr('The quiet observer', 'Der stille Blick'),
      tr(
        'You look closely and only speak up when it counts.',
        'Du schaust genau hin und meldest dich nur, wenn es passt.',
      ),
    ];
  };
  const ic = (d, c = '') =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" ${c}><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
  const I = {
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.5-7 8-7s8 2 8 7"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    gear: '<circle cx="12" cy="12" r="3.4"/><path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2M5.3 5.3l2.2 2.2M16.5 16.5l2.2 2.2M5.3 18.7l2.2-2.2M16.5 7.5l2.2-2.2"/>',
    acc: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.4-1.6 1.5-2.3 3-2.3s2.6.7 3 2.3M14.5 10H18M14.5 14H18"/>',
    down: '<path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16"/>',
    all: '<path d="M3 6.5l2 2 3.5-4M3 16.5l2 2 3.5-4M12 7h9M12 17h9"/>',
    file: '<path d="M14 2.5H6a1 1 0 0 0-1 1v17a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7.5zM14 2.5v5h5M9 13h6M9 17h6"/>',
    send: '<path d="M21.5 2.5 10.5 13.5M21.5 2.5l-7 19-4-8-8-4z"/>',
    wait: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.8 2.3"/>',
    up: '<path d="M12 16V4M7 8.5l5-5 5 5M4 15v5.5h16V15"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="11" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 15v2.5"/>',
    phone: '<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>',
    nocloud:
      '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9M9.5 6.3A6 6 0 0 1 17.8 10a4.3 4.3 0 0 1 2.7 6.5M3 3l18 18"/>',
    eye: '<path d="M9.9 5.3A10 10 0 0 1 12 5c5.5 0 9 7 9 7a17 17 0 0 1-2.3 3.2M6.5 6.8C4.2 8.5 3 12 3 12s3.5 7 9 7a9.5 9.5 0 0 0 5-1.5M3 3l18 18"/>',
    bin: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14.5h10l1-14.5M10 11v6M14 11v6"/>',
  };
  const chip = (i, s) => `<span class="chip">${i ? ic(I[i]) : ''}${s}</span>`;
  const guide = () => `<ol class="steps">
<li>${ic(I.menu)}<div><b>${tr('In the Instagram app, tap', 'Tippe in der Instagram-App auf')}</b><div class="path">${chip('me', tr('Profile', 'Profil'))}${chip('menu', tr('Menu', 'Menü'))}${chip('acc', tr('Accounts Center', 'Kontenübersicht'))}${chip('lock', tr('Your information and permissions', 'Deine Informationen und Berechtigungen'))}${chip('down', tr('Export your information', 'Deine Informationen exportieren'))}</div></div></li>
<li>${ic(I.phone)}<div><b>${tr('Create an export to your device', 'Erstelle einen Export auf dein Gerät')}</b><p>${tr('Pick your Instagram profile.', 'Wähle dabei dein Instagram-Profil aus.')}</p></div></li>
<li>${ic(I.all)}<div><b>${tr('Date range: all time', 'Zeitraum: gesamter Zeitraum')}</b><p>${tr('Otherwise parts of the year may be missing.', 'Sonst fehlen vielleicht Teile des Jahres.')}</p></div></li>
<li>${ic(I.file)}<div><b>${tr('Format:', 'Format:')} ${chip('', 'JSON')}</b><p>${tr('HTML doesn’t work here. Set media quality to low, so the file stays small.', 'HTML geht hier nicht. Stell die Medienqualität auf niedrig, dann bleibt die Datei klein.')}</p></div></li>
<li>${ic(I.wait)}<div><b>${tr('Wait for the email', 'Warte auf die E-Mail')}</b><p>${tr('It can take a while. The download link only works for a few days.', 'Das kann etwas dauern. Der Download-Link gilt nur ein paar Tage.')}</p></div></li>
<li>${ic(I.up)}<div><b>${tr('Choose the file here', 'Wähle die Datei hier aus')}</b><p>${tr('If you got several .zip files, choose them all together.', 'Hast du mehrere .zip-Dateien bekommen, wähle alle zusammen aus.')}</p></div></li></ol>`;
  const local = () => `<ul class="steps">
<li>${ic(I.phone)}<div><b>${tr('Everything happens on your device', 'Alles passiert auf deinem Gerät')}</b><p>${tr('Your browser opens the file and does all the counting. Photos and videos are skipped.', 'Dein Browser öffnet die Datei und zählt alles selbst. Fotos und Videos werden übersprungen.')}</p></div></li>
<li>${ic(I.nocloud)}<div><b>${tr('Nothing gets uploaded', 'Nichts wird hochgeladen')}</b><p>${tr('Your file isn’t sent to any server. After the first visit, it even works without internet.', 'Deine Datei geht an keinen Server. Nach dem ersten Öffnen läuft alles sogar ohne Internet.')}</p></div></li>
<li>${ic(I.eye)}<div><b>${tr('Nobody else sees it', 'Niemand sonst sieht es')}</b><p>${tr('Not even the person who sent you this page.', 'Auch nicht die Person, die dir diese Seite geschickt hat.')}</p></div></li>
<li>${ic(I.bin)}<div><b>${tr('Close the window and it’s gone', 'Fenster zu, Daten weg')}</b><p>${tr('Only your language and the Streamer setting are remembered.', 'Gemerkt werden nur deine Sprache und die Streamer-Einstellung.')}</p></div></li></ul>`;
  const importer = (
    home,
  ) => `<div class="acts"><label for="file" class="btn" data-pick role="button" tabindex="0">${ic(I.up)}${tr('Choose your Instagram file', 'Instagram-Datei wählen')}</label></div><p id="msg" role="status"></p><p class="hint">${tr('.zip or .json', '.zip oder .json')}</p><p class="safe">${ic(I.lock)}<span>${tr('Runs on your device. Nothing gets uploaded.', 'Läuft auf deinem Gerät. Nichts wird hochgeladen.')}</span></p>
${home ? `<div class="acts"><button class="lite" data-go="1">${tr('How to get your file', 'So bekommst du die Datei')}</button>${toggle()}${streamer()}</div>` : `<details><summary>${tr('How to get your file', 'So bekommst du deine Datei')}</summary>${guide()}</details><details><summary>${tr('What happens to your data', 'Was mit deinen Daten passiert')}</summary>${local()}</details><div class="install acts"></div>`}`;

  function landing() {
    const D = Array.from({ length: 180 }, (_, i) => 1 + ((i * 7919) % 61) + (i % 7 > 4 ? 15 : 0));
    return (
      sec(
        'sky',
        `${umschalter()}<h1>${tr('Make your Instagram Wrapped', 'Mach dein Instagram Wrapped')}</h1><p>${tr('Turn your Instagram export into a year in review, one card at a time.', 'Mach aus deinen Instagram-Daten einen Jahresrückblick, Karte für Karte.')}</p>${importer(true)}`,
        scene(
          'wl',
          tr('A half-finished wall of photos with a cat on top', 'Eine halbfertige Fotowand mit einer Katze'),
          rings(325, 130, 34, SUN) +
            cloud(30, 100) +
            ground(400, '#5b8f5a') +
            wall(D, 400, true) +
            cat(120, 234),
        ),
      ) +
      `<section class="sun list"><div><h2>${tr('How to get your file', 'So bekommst du deine Datei')}</h2>${guide()}</div></section>` +
      `<section class="pink list"><div><h2>${tr('Your data stays with you', 'Deine Daten bleiben bei dir')}</h2>${local()}<div class="acts"><label for="file" class="btn" data-pick role="button" tabindex="0">${ic(I.up)}${tr('Choose your file', 'Datei auswählen')}</label></div><div class="install acts"></div></div></section>`
    );
  }
  function cards() {
    const s = S,
      o = [],
      D = s.days.slice(s.from),
      g = 372 / 20,
      top = 400 - Math.ceil(D.length / 20) * g,
      all = s.on == s.span,
      X = igKarten({
        S,
        tr,
        N,
        esc,
        day,
        at,
        pl,
        lang,
        txt,
        streamer,
        hide,
        PUNKTE,
        R,
        T,
        foto,
        ground,
        cloud,
        cat,
        rings,
        scene,
        sec,
        farben: { INK, RED, SKY, PINK, SUN },
      });
    o.push(
      sec(
        'sky',
        `${umschalter()}<h1>${ich() ? tr(`${esc(s.name)}’s ${s.year} on Instagram`, `${esc(s.name)}: dein ${s.year} auf Instagram`) : tr(`Your ${s.year} on Instagram`, `Dein ${s.year} auf Instagram`)}</h1><p>${
          all
            ? tr(
                `You did something every single day from ${day(s.from)} to ${day(s.days.length - 1)}.`,
                `Vom ${day(s.from)} bis zum ${day(s.days.length - 1)} warst du jeden einzelnen Tag aktiv.`,
              )
            : tr(
                `You were active on ${N(s.on)} of ${N(s.span)} days, with a best run of ${pl(s.streak, 'day')}.`,
                `Du warst an ${N(s.on)} von ${N(s.span)} Tagen aktiv. Deine längste Serie: ${pl(s.streak, 'day')} am Stück.`,
              )
        }</p><p id="read" aria-live="polite">${tr('One photo is one day. Darker means more happened. Tap one.', 'Ein Foto ist ein Tag. Je dunkler, desto mehr war los. Tipp eins an.')}</p><p class="knopf">${toggle()} ${streamer()}</p>`,
        scene(
          'wall',
          tr(`A wall of ${D.length} photos, one per day`, `Eine Wand aus ${D.length} Fotos, eins pro Tag`),
          rings(326, top - 46, 26, SUN) +
            cloud(16, top - 70, 0.9) +
            ground(400, '#5b8f5a') +
            wall(D, 400, true) +
            cat(200, top + (D.length % 20 && D.length % 20 < 14 ? g : 0) + 1),
        ),
      ),
    );
    o.push(
      X.herzen(),
      X.podest(),
      X.hashtags(),
      X.rausch(),
      X.uhr(),
      X.woche(),
      X.tag(),
      X.pause(),
      X.vorjahr(),
      X.jahre(),
      X.post(),
      X.mensch(),
      X.antwort(),
      X.emoji(),
      X.lieferung(),
      X.stimme(),
      X.kommentare(),
      X.story(),
      X.suchen(),
      X.schatz(),
      X.werbung(),
      X.treue(),
      X.zurueck(),
      X.fans(),
      X.beitraege(),
      X.film(),
    );
    const [ty, wy] = type(),
      L = [
        [tr('Likes given', 'Likes verteilt'), N(s.likes.n)],
        s.dm && [tr('Messages', 'Nachrichten'), N(s.dm.n)],
        [tr('Active days', 'Aktive Tage'), N(s.on)],
        [tr('Best daily run', 'Längste Serie'), pl(s.streak, 'day')],
        s.comments && [tr('Comments', 'Kommentare'), N(s.comments.n)],
        s.saved && [tr('Posts saved', 'Gespeichert'), N(s.saved)],
        s.posts && [tr('Posts and stories', 'Beiträge, Storys'), N(s.posts.n)],
        [tr('Peak hour', 'Stoßzeit'), s.hours.indexOf(Math.max(...s.hours)) + ':00'],
      ].filter((x) => x);
    if (L.length % 2) L.push([tr('Biggest day', 'Stärkster Tag'), N(s.max[1])]);
    S.sum = { ty, wy, L };
    const strip = `<svg viewBox="0 0 382 56" aria-hidden="true">${R(0, 0, 382, 56, SKY)}<g transform="translate(-8 0)">${wall(D.slice(-60), 57, false)}</g></svg>`;
    o.push(
      sec(
        'sun',
        '',
        `<div class="s solo"><div id="card">${strip}<div><p>${ich() ? esc(s.name) + ', ' + tr('your', 'dein') : tr('Your', 'Dein')} ${tr(`${s.year} type is`, `Typ ${s.year}:`)}</p><h2>${ty}</h2><p>${wy}</p><dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div><div class="acts"><button id="mk">${tr('Turn into a picture', 'In ein Bild verwandeln')}</button></div></div>`,
      ).replace('<div class="t"></div>', ''),
      sec(
        'sky',
        `${umschalter()}<h2>${tr('Make another one', 'Mach noch eins')}</h2>${
          (s.others || []).length
            ? `<p class="knopf">${s.others
                .slice(0, 8)
                .map((y) => `<button class="lite" data-year="${y}">${y}</button>`)
                .join('')}</p>`
            : ''
        }${importer(false)}<details><summary>${tr('How this was counted', 'So wurde gezählt')}</summary>${tr(
          '<p>Instagram doesn’t export how long you were in the app, so this only counts what you did: likes, comments, messages you sent, saved posts, and your own posts and stories. Times use this device’s time zone.</p><p>A reply counts when it came within 12 hours, in chats between two people. Emojis come from messages you sent. Message texts are never shown.</p><p>For some things, such as searches and ads, Instagram may only include recent entries.</p>',
          '<p>Instagram verrät nicht, wie lange du in der App warst. Gezählt wird deshalb nur, was du getan hast: Likes, Kommentare, gesendete Nachrichten, gespeicherte und eigene Beiträge und Storys. Die Uhrzeiten richten sich nach der Zeitzone dieses Geräts.</p><p>Als Antwort zählt, was innerhalb von 12 Stunden kam, in Chats zu zweit. Die Emojis stammen aus deinen gesendeten Nachrichten. Nachrichtentexte werden nie angezeigt.</p><p>Manches, zum Beispiel Suchen und Werbung, enthält der Export möglicherweise nur für die letzte Zeit.</p>',
        )}</details><p><button class="lite" data-weg>${tr('Clear my data now', 'Meine Daten jetzt löschen')}</button></p>`,
        scene(
          'end',
          tr('A cat beside a few photos', 'Eine Katze neben ein paar Fotos'),
          ground(395, '#5b8f5a') + wall(D.slice(0, 26), 395, false) + cat(330, 395, 1.4),
        ),
      ),
    );
    return o.join('');
  }
  function draw(top = true) {
    document.documentElement.lang = lang;
    $('pic').querySelector('p').textContent = tr('Your picture is ready.', 'Dein Bild ist fertig.');
    $('shut').textContent = tr('Close', 'Schließen');
    $('save').textContent = tr('Save or share', 'Speichern oder teilen');
    $('pic').querySelector('img').alt = tr('Your Wrapped card', 'Deine Wrapped-Karte');
    $('file').setAttribute('aria-label', tr('Instagram export file', 'Instagram-Datei'));
    $('app').innerHTML = S ? cards() : landing();
    if (S) merken(S.year, fertig);
    const E = [...document.querySelectorAll('section')];
    $('bar').innerHTML = S ? E.map(() => '<i></i>').join('') : '';
    const B = [...$('bar').children];
    io?.disconnect();
    io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          cur = E.indexOf(e.target);
          B.forEach((b, i) => b.classList.toggle('on', i <= cur));
          $('bar').className = e.target.className == 'ink' ? 'dk' : '';
          const p = e.target.querySelector('#plank');
          if (p && !p.dataset.done) {
            p.dataset.done = 1;
            p.style.transition = 'none';
            p.style.transform = 'rotate(0)';
            p.getBoundingClientRect();
            p.style.transition = 'transform 1.1s cubic-bezier(.3,1.5,.5,1)';
            p.style.transform = `rotate(${p.dataset.a}deg)`;
          }
        }),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    E.forEach((x) => io.observe(x));
    fillInstall();
    if (top) scrollTo({ top: 0, behavior: 'instant' });
  }
  // Installieren: Knopf, wenn der Browser es anbietet, sonst ein Hinweis für iPhone und iPad
  let ask = null;
  const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () =>
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1);
  function fillInstall() {
    document.querySelectorAll('.install').forEach((e) => {
      e.innerHTML = isApp()
        ? ''
        : ask
          ? `<button class="lite" data-install>${ic(I.down)}${tr('Install the app', 'App installieren')}</button>`
          : isIOS()
            ? `<p>${tr('To install: tap Share in Safari, then Add to Home Screen.', 'Als App installieren: in Safari auf Teilen tippen, dann auf „Zum Home-Bildschirm“.')}</p>`
            : '';
    });
  }
  let raw = null;
  const say = (t) => {
      const m = $('msg');
      if (m) m.textContent = t;
    },
    tick = () => new Promise((r) => setTimeout(r, 40));
  function zeige(y) {
    S = fertig[y];
    S.others = Object.keys(fertig)
      .map(Number)
      .filter((k) => k != y)
      .sort((a, b) => b - a);
    draw();
  }
  // Alle Jahre gleich auswerten, damit man später ohne die Datei wechseln kann
  async function auswerten() {
    fertig = {};
    for (const y of years(raw).slice(0, 12)) {
      fertig[y] = stats(raw, y);
      await tick();
    }
    raw = null;
    zeige(Math.max(...Object.keys(fertig)));
  }
  async function load(files) {
    const kaputt = () =>
      Error(
        tr(
          'That .zip couldn’t be opened. Download it from Instagram again.',
          'Diese .zip lässt sich nicht öffnen. Lad sie noch einmal bei Instagram herunter.',
        ),
      );
    try {
      say(tr('Reading your file…', 'Deine Datei wird gelesen…'));
      await tick();
      const D = [];
      let html = false;
      for (const f of files) {
        if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
          if (!self.DecompressionStream)
            throw Error(
              tr(
                'This browser is too old to unpack the file. Update it, or unpack the .zip and choose the .json files inside.',
                'Dieser Browser ist zu alt zum Entpacken. Aktualisiere ihn oder entpack die .zip und wähl die .json-Dateien darin aus.',
              ),
            );
          let L;
          try {
            L = await zipLesen(f);
          } catch {
            throw kaputt();
          }
          if (L.some((e) => /^TikTok\/|user_data_tiktok/i.test(e.name)))
            throw Error(
              tr(
                'That’s a TikTok export. Tap TikTok at the top, then choose it there.',
                'Das ist ein TikTok-Export. Tippe oben auf TikTok und wähle ihn dort aus.',
              ),
            );
          html ||= L.some((e) =>
            /likes\/liked_posts[^/]*\.html$|message_\d+\.html$|start_here\.html$/i.test(e.name),
          );
          L = L.filter((e) => !/__MACOSX/.test(e.name) && artVon(e.name));
          for (let i = 0; i < L.length; i++) {
            if (i % 40 == 39) {
              say(
                tr(
                  `Reading file ${N(i + 1)} of ${N(L.length)}…`,
                  `Datei ${N(i + 1)} von ${N(L.length)} wird gelesen…`,
                ),
              );
              await tick();
            }
            let t;
            try {
              t = await L[i].read();
            } catch {
              throw kaputt();
            }
            D.push({ art: artVon(L[i].name), json: JSON.parse(t) });
          }
        } else if (/\.json$/i.test(f.name)) {
          const art = artVon(f.webkitRelativePath || f.name) || artOhneOrdner(f.name);
          if (art) D.push({ art, json: JSON.parse(await f.text()) });
        } else html ||= /\.html?$/i.test(f.name);
      }
      say(tr('Counting your year…', 'Dein Jahr wird gezählt…'));
      await tick();
      raw = lesen(D);
      const Y = years(raw);
      if (!Y.length)
        throw Error(
          html
            ? tr(
                'This export is in HTML format. Create a new one on Instagram and pick JSON.',
                'Dieser Export ist im HTML-Format. Erstelle bei Instagram einen neuen und wähle JSON.',
              )
            : tr(
                'There are no likes, messages or comments in that file. Create a new export on Instagram with all information, in JSON format.',
                'In dieser Datei sind keine Likes, Nachrichten oder Kommentare. Erstelle bei Instagram einen neuen Export mit allen Informationen, im Format JSON.',
              ),
        );
      await auswerten();
    } catch (e) {
      say(
        e instanceof SyntaxError
          ? tr(
              'A .json file in there is damaged. Download the export again.',
              'Eine .json-Datei darin ist beschädigt. Lad den Export noch einmal herunter.',
            )
          : e.message,
      );
    } finally {
      $('file').value = '';
    }
  }
  // Bild teilen (Handy) oder herunterladen (Computer)
  let pic = null;
  async function savePic() {
    if (!pic) return;
    const f = new File([pic], `ig-wrapped-${S.year}.png`, { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
      } catch {}
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(pic);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function picture() {
    const c = document.createElement('canvas'),
      x = c.getContext('2d');
    c.width = 1080;
    c.height = 1920;
    const F = (z, f) =>
        (x.font = f
          ? `400 ${z}px "Dela Gothic One",Impact,sans-serif`
          : `600 ${z}px "Instrument Sans",sans-serif`),
      b = (c, a, b, w, h) => {
        x.fillStyle = c;
        x.fillRect(a, b, w, h);
      };
    b(SKY, 0, 0, 1080, 1920);
    [
      [0.25, 190],
      [0.45, 140],
      [1, 92],
    ].forEach(([o, r]) => {
      x.globalAlpha = o;
      x.fillStyle = SUN;
      x.beginPath();
      x.arc(890, 215, r, 0, 7);
      x.fill();
    });
    x.globalAlpha = 1;
    x.fillStyle = INK;
    let z = 92;
    const h = ich()
      ? tr(`${S.name}’s ${S.year}`, `${S.name}: ${S.year}`)
      : tr(`My ${S.year}`, `Mein ${S.year}`);
    do F((z -= 4), 1);
    while (x.measureText(h).width > 940 && z > 40);
    x.fillText(h, 70, 190);
    F(66, 1);
    x.fillText(tr('on Instagram', 'auf Instagram'), 70, 280);
    const D = S.days.slice(S.from),
      v = D.filter((n) => n).sort((a, b) => a - b),
      q = [0.15, 0.4, 0.7, 0.9, 0.98].map((p) => v[Math.floor(p * v.length)] || 0);
    D.slice(-95).forEach((n, i) => {
      const X = (i % 19) * 57,
        Y = 653 - Math.floor(i / 19) * 57;
      b('#fff', X, Y, 54, 54);
      b(n ? cols[q.filter((c) => n >= c).length] : '#e9dcec', X + 5, Y + 5, 44, 44);
      b('#3a124855', X + 5, Y + 36, 44, 13);
    });
    b(RED, 0, 710, 1080, 1210);
    const { ty, wy, L } = S.sum;
    x.fillStyle = '#fff';
    F(42);
    x.fillText(tr(`My ${S.year} type is`, `Mein Typ ${S.year}`), 70, 810);
    z = 100;
    do F((z -= 4), 1);
    while (x.measureText(ty).width > 940);
    x.fillText(ty, 70, 915);
    F(38);
    let ln = '',
      Y = 985;
    for (const w of wy.split(' ')) {
      if (x.measureText(ln + w).width > 940) {
        x.fillText(ln, 70, Y);
        Y += 48;
        ln = '';
      }
      ln += w + ' ';
    }
    x.fillText(ln, 70, Y);
    L.forEach(([a, n], i) => {
      const X = 70 + (i % 2) * 490,
        y = 1150 + Math.floor(i / 2) * 180;
      x.fillStyle = '#ffd3dc';
      F(36);
      x.fillText(a, X, y);
      x.fillStyle = '#fff';
      F(60, 1);
      x.fillText(n, X, y + 72);
    });
    $('pic').querySelector('img').src = c.toDataURL('image/png');
    c.toBlob((b) => (pic = b), 'image/png');
    $('pic').showModal();
  }
  document.addEventListener('click', (e) => {
    const t = e.target,
      b = t.closest('[data-i]');
    if (b && t.closest('#wall')) {
      const i = +b.dataset.i + S.from;
      $('read').textContent = `${day(i, 1)}: ${pl(S.days[i], 'action')}`;
      document.querySelector('#wall [stroke]')?.removeAttribute('stroke');
      b.setAttribute('stroke', INK);
      b.setAttribute('stroke-width', '2');
    } else if (t.dataset.w) {
      S.tags.splice(+t.dataset.w, 1);
      const y = scrollY;
      draw(false);
      scrollTo({ top: y, behavior: 'instant' });
    } else if (t.dataset.x != null) {
      S.search.list.splice(+t.dataset.x, 1);
      const y = scrollY;
      draw(false);
      scrollTo({ top: y, behavior: 'instant' });
    } else if ('lang' in t.dataset) {
      lang = tr('de', 'en');
      try {
        localStorage.setItem('tt-wrapped-sprache', lang);
      } catch {}
      const y = scrollY;
      draw(false);
      scrollTo({ top: y, behavior: 'instant' });
    } else if (t.dataset.go)
      document.querySelectorAll('section')[+t.dataset.go].scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
      });
    else if ('hide' in t.dataset) {
      hide = !hide;
      try {
        localStorage.setItem('tt-wrapped-streamer', hide ? '1' : '0');
      } catch {}
      const y = scrollY;
      draw(false);
      scrollTo({ top: y, behavior: 'instant' });
    } else if (t.dataset.year) zeige(+t.dataset.year);
    else if ('weg' in t.dataset) {
      vergessen();
      fertig = {};
      S = null;
      draw();
    } else if (t.closest('[data-install]')) {
      ask?.prompt();
      ask = null;
      fillInstall();
    } else if (t.id == 'save') savePic();
    else if (t.id == 'mk') picture();
    else if (t.id == 'shut') $('pic').close();
  });
  $('file').addEventListener('change', (e) => e.target.files.length && load([...e.target.files]));
  addEventListener('dragover', (e) => {
    e.preventDefault();
    document.body.classList.add('over');
  });
  addEventListener('dragleave', () => document.body.classList.remove('over'));
  addEventListener('drop', (e) => {
    e.preventDefault();
    document.body.classList.remove('over');
    if (e.dataTransfer.files.length) load([...e.dataTransfer.files]);
  });
  addEventListener('keydown', (e) => {
    if ($('pic').open) return;
    if ((e.key == 'Enter' || e.key == ' ') && e.target.matches('[data-pick]')) {
      e.preventDefault();
      $('file').click();
      return;
    }
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key],
      E = document.querySelectorAll('section');
    if (k && E[cur + k]) {
      e.preventDefault();
      E[cur + k].scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
      });
    }
  });
  {
    const d = holen();
    if (d) {
      fertig = d.jahre;
      zeige(d.jahr);
    } else draw();
  }

  // PWA: offline nutzbar und installierbar
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e;
    fillInstall();
  });
  addEventListener('appinstalled', () => {
    ask = null;
    fillInstall();
  });
}
