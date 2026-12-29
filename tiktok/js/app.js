// Oberfläche von TikTok Wrapped: Startseite, Import, Karten und Bild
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
  const LAND = {
      'United Kingdom': 'Großbritannien',
      'United States': 'USA',
      Germany: 'Deutschland',
      Austria: 'Österreich',
      Switzerland: 'Schweiz',
      France: 'Frankreich',
      Italy: 'Italien',
      Spain: 'Spanien',
      Netherlands: 'Niederlande',
      Belgium: 'Belgien',
      Poland: 'Polen',
      Hungary: 'Ungarn',
      Romania: 'Rumänien',
      Greece: 'Griechenland',
      Turkey: 'Türkei',
      Sweden: 'Schweden',
      Norway: 'Norwegen',
      Denmark: 'Dänemark',
      Finland: 'Finnland',
      Ireland: 'Irland',
      Slovenia: 'Slowenien',
      Croatia: 'Kroatien',
      Serbia: 'Serbien',
      Russia: 'Russland',
      Canada: 'Kanada',
      Mexico: 'Mexiko',
      Brazil: 'Brasilien',
      Argentina: 'Argentinien',
      India: 'Indien',
      'South Korea': 'Südkorea',
      Philippines: 'Philippinen',
      Indonesia: 'Indonesien',
      Australia: 'Australien',
      'South Africa': 'Südafrika',
      Egypt: 'Ägypten',
      'Dominican Republic': 'Dominikanische Republik',
    },
    land = (n) => (lang == 'de' && LAND[n]) || n;
  const PL = {
    video: ['Video', 'Videos'],
    day: ['Tag', 'Tage'],
    hour: ['Stunde', 'Stunden'],
    comment: ['Kommentar', 'Kommentare'],
    play: ['Wiedergabe', 'Wiedergaben'],
    year: ['Jahr', 'Jahre'],
    character: ['Zeichen', 'Zeichen'],
  };
  const note = (n) =>
    !n
      ? ''
      : n.n
        ? tr(n.n + ' times', n.n + '-mal')
        : n == 'first'
          ? tr('Your first search of the year', 'Deine erste Suche des Jahres')
          : n == 'last'
            ? tr('Your latest search', 'Deine letzte Suche')
            : n[lang] || n;
  const toggle = () => `<button class="lite" data-lang>${tr('Auf Deutsch', 'In English')}</button>`;
  const { umschalter, merken, holen, vergessen } = gemeinsam('tiktok');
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
  const INK = '#171c4d',
    RED = '#cf3527',
    SKY = '#9ad0f7',
    PINK = '#ffc6d0',
    SUN = '#ffdf4d';
  const R = (x, y, w, h, c, o = '') =>
    `<rect x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" fill="${c}" ${o}/>`;
  const T = (x, y, s, z = 15, o = '') => `<text x="${x}" y="${y}" font-size="${z}" ${o}>${s}</text>`;
  const brick = (x, y, w, h, c, o = '') =>
    `<g ${o}>${R(x, y, w, h, c, 'rx="1.2"')}${R(x, y, w, h * 0.24, '#fff', 'opacity=".32" rx="1"')}${R(x, y + h * 0.8, w, h * 0.2, '#000', 'opacity=".2" rx="1"')}</g>`;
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
  const cols = ['#ffe1d9', '#fbb5a6', '#ee7f6b', '#d94a38', '#a82217', '#6f110c'];
  const wall = (D, base, anim, per = 14) => {
    const v = D.filter((n) => n).sort((a, b) => a - b),
      q = [0.15, 0.4, 0.7, 0.9, 0.98].map((p) => v[Math.floor(p * v.length)] || 0),
      sh = (n) => cols[n ? q.filter((c) => n >= c).length : 0];
    let h = '',
      n = D.length,
      rows = Math.ceil(n / per);
    for (let r = 0; r < rows; r++) {
      const k = Math.min(per, n - r * per),
        off = r % 2 ? 12.75 : 0,
        y = base - (r + 1) * 11.5;
      h += `<g ${anim ? `class="lay" style="animation-delay:${r * 40}ms"` : ''}>${R(15 + off - 1, y - 0.5, k * 25.5 + 0.5, 12, '#c9a79f')}`;
      for (let c = 0; c < k; c++)
        h += brick(15 + off + c * 25.5, y, 24, 10, sh(D[r * per + c]), `data-i="${r * per + c}"`);
      h += '</g>';
    }
    return h;
  };
  const sec = (c, t, s) => `<section class="${c}"><div class="t">${t}</div>${s}</section>`;
  const TOPS = [
    [330, 'the Eiffel Tower', 'des Eiffelturms', 'Eiffelturm'],
    [828, 'the Burj Khalifa', 'des Burj Khalifa', 'Burj Khalifa'],
    [1085, 'Table Mountain', 'des Tafelbergs', 'Tafelberg'],
    [2962, 'the Zugspitze', 'der Zugspitze', 'Zugspitze'],
    [3798, 'the Großglockner', 'des Großglockners', 'Großglockner'],
    [4806, 'Mont Blanc', 'des Mont Blanc', 'Mont Blanc'],
    [5895, 'Kilimanjaro', 'des Kilimandscharo', 'Kilimandscharo'],
    [8849, 'Everest', 'des Mount Everest', 'Everest'],
  ];
  const type = () => {
    const s = S,
      n = s.hours.slice(0, 5).reduce((a, b) => a + b, 0) / s.total;
    if (s.comments?.calls)
      return [
        tr('The border officer', 'Die Grenzkontrolle'),
        tr(
          'You see a stranger’s video and tell them where they live.',
          'Du siehst ein fremdes Video und sagst den Leuten, woher sie kommen.',
        ),
      ];
    if (s.x?.stream?.n >= 5)
      return [
        tr('The live show', 'Die Live-Show'),
        tr(
          `You didn’t just watch, you went live ${N(s.x.stream.n)} times.`,
          `Du hast nicht nur zugeschaut, du warst ${N(s.x.stream.n)}-mal selbst live.`,
        ),
      ];
    if (s.x?.posts?.n >= 10)
      return [
        tr('The studio', 'Das Studio'),
        tr(
          `You didn’t just scroll, you posted ${N(s.x.posts.n)} videos.`,
          `Du hast nicht nur gescrollt, du hast ${N(s.x.posts.n)} Videos gepostet.`,
        ),
      ];
    if (n > 0.15)
      return [
        tr('The night shift', 'Die Nachtschicht'),
        tr(
          `${Math.round(n * 100)}% of your videos played between midnight and 5 am.`,
          `${Math.round(n * 100)} % deiner Videos liefen zwischen Mitternacht und 5 Uhr.`,
        ),
      ];
    if (s.friend && s.friend.sent / s.span > 2)
      return [
        tr('The courier', 'Der Lieferdienst'),
        tr(
          `You delivered ${N(s.friend.sent)} videos to one person.`,
          `Du hast ${N(s.friend.sent)} Videos an eine Person geliefert.`,
        ),
      ];
    if (s.search && s.search.n / s.span > 4)
      return [
        tr('The detective', 'Die Spürnase'),
        tr(
          'You see something odd and have to look it up.',
          'Du siehst etwas Komisches und musst es sofort nachschauen.',
        ),
      ];
    if (s.replay && s.replay.n >= 15)
      return [
        tr('The replayer', 'Die Dauerschleife'),
        tr('When you like a video, once is not enough.', 'Wenn dir ein Video gefällt, reicht einmal nicht.'),
      ];
    if (s.we > s.wk * 1.4)
      return [
        tr('The weekender', 'Die Wochenend-Schicht'),
        tr(
          'You save your scrolling for Saturday and Sunday.',
          'Du hebst dir das Scrollen für Samstag und Sonntag auf.',
        ),
      ];
    if (s.max[1] > 1000)
      return [
        tr('The marathoner', 'Der Marathon'),
        tr('When you get going, you do not stop.', 'Wenn du einmal anfängst, hörst du nicht auf.'),
      ];
    if (s.on == s.span && s.span > 60)
      return [
        tr('The regular', 'Der Stammgast'),
        tr('You turned up every single day.', 'Du warst wirklich jeden Tag da.'),
      ];
    return [
      tr('The steady scroller', 'Die ruhige Kugel'),
      tr('A bit most days, and no drama.', 'Fast jeden Tag ein bisschen, ganz ohne Drama.'),
    ];
  };
  const why = () => {
    const h = S.hours.indexOf(Math.max(...S.hours));
    return [
      h,
      h >= 11 && h <= 13
        ? tr('Lunch belongs to TikTok', 'Mittags gehörst du TikTok')
        : h >= 5 && h < 11
          ? tr('You start the day on TikTok', 'Dein Tag beginnt mit TikTok')
          : h < 18 && h > 13
            ? tr('Your afternoons go to TikTok', 'Nachmittags ist TikTok-Zeit')
            : h >= 18 && h < 23
              ? tr('Evenings belong to TikTok', 'Abends gehörst du TikTok')
              : tr('You scroll while others sleep', 'Du scrollst, wenn andere schlafen'),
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
<li>${ic(I.menu)}<div><b>${tr('In the TikTok app, tap', 'Tippe in der TikTok-App auf')}</b><div class="path">${chip('me', tr('Profile', 'Profil'))}${chip('menu', tr('Menu', 'Menü'))}${chip('gear', tr('Settings and privacy', 'Einstellungen und Datenschutz'))}${chip('acc', tr('Account', 'Konto'))}${chip('down', tr('Download your data', 'Deine Daten herunterladen'))}</div></div></li>
<li>${ic(I.all)}<div><b>${tr('Select all the data', 'Wähle alle Daten aus')}</b><p>${tr('Your watch history has to be included.', 'Dein Wiedergabeverlauf muss dabei sein.')}</p></div></li>
<li>${ic(I.file)}<div><b>${tr('Pick a file format', 'Wähle ein Dateiformat')}</b><p>${chip('', 'JSON')} ${tr('or', 'oder')} ${chip('', 'TXT')} ${tr('Both work here.', 'Hier geht beides.')}</p></div></li>
<li>${ic(I.send)}<div><b>${tr('Tap Request data', 'Tippe auf Daten anfordern')}</b></div></li>
<li>${ic(I.wait)}<div><b>${tr('Wait for TikTok', 'Warte auf TikTok')}</b><p>${tr('It can take a few days. Download the file soon after, because it expires.', 'Das kann ein paar Tage dauern. Lade die Datei dann bald herunter, denn sie läuft ab.')}</p></div></li>
<li>${ic(I.up)}<div><b>${tr('Choose the file here', 'Wähle die Datei hier aus')}</b><p>${tr('You can leave a .zip as it is.', 'Eine .zip kannst du so lassen, wie sie ist.')}</p></div></li></ol>`;
  const local = () => `<ul class="steps">
<li>${ic(I.phone)}<div><b>${tr('Everything happens on your device', 'Alles passiert auf deinem Gerät')}</b><p>${tr('Your browser opens the file and does all the counting.', 'Dein Browser öffnet die Datei und zählt alles selbst.')}</p></div></li>
<li>${ic(I.nocloud)}<div><b>${tr('Nothing gets uploaded', 'Nichts wird hochgeladen')}</b><p>${tr('Your file isn’t sent to any server. After the first visit, it even works without internet.', 'Deine Datei geht an keinen Server. Nach dem ersten Öffnen läuft alles sogar ohne Internet.')}</p></div></li>
<li>${ic(I.eye)}<div><b>${tr('Nobody else sees it', 'Niemand sonst sieht es')}</b><p>${tr('Not even the person who sent you this page.', 'Auch nicht die Person, die dir diese Seite geschickt hat.')}</p></div></li>
<li>${ic(I.bin)}<div><b>${tr('Close the window and it’s gone', 'Fenster zu, Daten weg')}</b><p>${tr('Only your language and the Streamer setting are remembered.', 'Gemerkt werden nur deine Sprache und die Streamer-Einstellung.')}</p></div></li></ul>`;
  const importer = (
    home,
  ) => `<div class="acts"><label for="file" class="btn" data-pick role="button" tabindex="0">${ic(I.up)}${tr('Choose your TikTok file', 'TikTok-Datei wählen')}</label></div><p id="msg" role="status"></p><p class="hint">${tr('.zip, .json or .txt', '.zip, .json oder .txt')}</p><p class="safe">${ic(I.lock)}<span>${tr('Runs on your device. Nothing gets uploaded.', 'Läuft auf deinem Gerät. Nichts wird hochgeladen.')}</span></p>
${home ? `<div class="acts"><button class="lite" data-go="1">${tr('How to get your file', 'So bekommst du die Datei')}</button>${toggle()}${streamer()}</div>` : `<details><summary>${tr('How to get your file', 'So bekommst du deine Datei')}</summary>${guide()}</details><details><summary>${tr('What happens to your data', 'Was mit deinen Daten passiert')}</summary>${local()}</details><div class="install acts"></div>`}`;

  // Die Kommentar-Karte: eine Zeichnung pro Kommentar-Typ
  const chat = (c) => {
    const L = c.moods,
      m = L[(S.mood || 0) % L.length],
      q = m.quote ? tr(`“${txt(m.quote)}”`, `„${txt(m.quote)}“`) : '',
      base = ground(390, INK),
      lab = 'text-anchor="middle"';
    const W = (h, p, s, col = 'red') =>
      sec(
        col,
        `<h2>${h}</h2><p>${p}</p>${L.length > 1 ? `<p><button class="lite" data-mood>${tr(`Show another side`, `Andere Seite zeigen`)}</button></p>` : ''}`,
        s,
      );
    const paper = (h) => `<div class="s"><div class="pass">${h}</div></div>`;
    const K = {
      lands: () =>
        W(
          c.calls
            ? tr('You ran comment border control', 'Grenzkontrolle in den Kommentaren')
            : tr('Your comments crossed borders', 'Deine Kommentare reisen gern'),
          (c.calls
            ? tr(
                `About half of your ${N(c.n)} comments told someone which country they were in or from.`,
                `Rund die Hälfte deiner ${N(c.n)} Kommentare sagt jemandem, wo er ist oder herkommt.`,
              )
            : tr(
                `You left ${pl(c.n, 'comment')} and named ${c.lands.length} countries.`,
                `${pl(c.n, 'comment')}, und ${c.lands.length} Länder kommen darin vor.`,
              )) +
            (c.quote ? tr(` “${txt(c.quote)}”, for example.`, ` Zum Beispiel: „${txt(c.quote)}“`) : ''),
          paper(
            c.lands
              .slice(0, 20)
              .map(
                ([n, k], i) =>
                  `<span class="${i < 3 ? 'l' : i % 3 == 0 ? 'r' : ''}" style="--r:${[-4, 3, -1, 4, -3][i % 5]}deg;--c:${['#cf3527', '#171c4d', '#1f6f43', '#2c3a9b', '#a8326a'][(i * 2) % 5]}">${esc(land(n))}${k > 1 ? ' × ' + k : ''}</span>`,
              )
              .join(''),
          ),
        ),
      emoji: () => {
        const mx = m.top[0][1];
        let b = '';
        [
          [0, 200],
          [1, 80],
          [2, 320],
        ].forEach(([i, x]) => {
          const e = m.top[i];
          if (!e) return;
          const r = Math.max(3, Math.round((e[1] / mx) * 12)),
            y = 390 - r * 16;
          for (let j = 0; j < r; j++)
            for (let k = 0; k < 4; k++)
              b += brick(
                x - 54 + k * 27 + (j % 2 ? 4 : -2),
                390 - (j + 1) * 16,
                25.5,
                14.5,
                i ? (i == 1 ? SKY : PINK) : SUN,
              );
          b += T(x, y - 18, esc(e[0]), i ? 58 : 80, lab) + T(x, 411, '× ' + N(e[1]), 17, lab);
        });
        return W(
          tr('Your comments speak emoji', 'Deine Kommentare sprechen Emoji'),
          `${tr(`${N(m.hits)} of your ${N(c.n)} comments had at least one. These came up most.`, `${N(m.hits)} von ${N(c.n)} Kommentaren hatten mindestens eins. Diese kamen am häufigsten vor.`)}`,
          scene(
            'emo',
            tr('Your most used emoji on a brick podium', 'Deine häufigsten Emojis auf einem Podest'),
            rings(200, 130, 62, '#ff7a63') + base + b,
          ),
        );
      },
      ask: () => {
        const g = ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'];
        let b = '';
        g.forEach((l, y) =>
          [...l].forEach((ch, x) => {
            if (ch == '#')
              for (let k = 0; k < 3; k++)
                for (let h = 0; h < 2; h++)
                  b += brick(38 + x * 46 + h * 22 + (k % 2 ? 3 : 0), 88 + y * 42 + k * 13.4, 21, 12.4, SUN);
          }),
        );
        return W(
          tr('You ask the questions', 'Du stellst die Fragen'),
          `${tr(`${N(m.hits)} of your ${N(c.n)} comments had a question mark in them.${q ? ` Like ${q}` : ''}`, `${N(m.hits)} von ${N(c.n)} Kommentaren hatten ein Fragezeichen.${q ? ` Zum Beispiel ${q}` : ''}`)}`,
          scene(
            'ask',
            tr(
              'A giant question mark made of bricks, with a cat looking up at it',
              'Ein riesiges Fragezeichen aus Ziegeln',
            ),
            rings(150, 190, 75, '#e5594a') + base + b + cat(305, 390, 1.5),
          ),
        );
      },
      laugh: () => {
        let b = '';
        const k = Math.min(m.hits, 48);
        for (let i = 0; i < k; i++) {
          const r = Math.floor(i / 6),
            x = 22 + (i % 6) * 58 + (r % 2 ? 16 : 0),
            y = 390 - (r + 1) * 31;
          b +=
            brick(x, y, 56, 29, [SUN, PINK, SKY][(i * 2 + r) % 3]) +
            `<text x="${x + 28}" y="${y + 21}" ${lab} class="f" font-size="17" style="fill:${INK}">HA</text>`;
        }
        return W(
          tr('You’re a good audience', 'Du lachst gern mit'),
          `${tr(`${N(m.hits)} of your ${N(c.n)} comments had a laugh in them. That’s one brick each${m.hits > 48 ? ', up to where we ran out of wall' : ''}.`, `In ${N(m.hits)} von ${N(c.n)} Kommentaren hast du gelacht. Dafür gibt es je einen Ziegel${m.hits > 48 ? ', bis die Mauer voll war' : ''}.`)}`,
          scene(
            'ha',
            tr('A wall of bricks that say HA', 'Eine Mauer aus Ziegeln mit der Aufschrift HA'),
            base + b + cat(300, 390 - Math.ceil(k / 6) * 31 + (k % 6 && k % 6 < 5 ? 31 : 0), 1.1),
          ),
        );
      },
      caps: () =>
        W(
          tr('You comment at full volume', 'Du kommentierst in voller Lautstärke'),
          `${tr(`${N(m.hits)} of your ${N(c.n)} comments were all capitals.`, `${N(m.hits)} von ${N(c.n)} Kommentaren waren komplett in GROSSBUCHSTABEN.`)}${q ? ` ${q}` : ''}`,
          scene(
            'loud',
            tr('A megaphone', 'Ein Megafon'),
            base +
              [0, 1, 2]
                .map(
                  (i) =>
                    `<path d="M${318 + i * 24} ${200 - i * 26}a${70 + i * 26} ${70 + i * 26} 0 0 1 0 ${80 + i * 52}" fill="none" stroke="${SUN}" stroke-width="13" stroke-linecap="round"/>`,
                )
                .join('') +
              `<path d="M118 262l22 92h42l-20-92z" fill="${INK}"/><path d="M60 200h70l150-88v256l-150-88H60a26 26 0 0 1-26-26v-28a26 26 0 0 1 26-26z" fill="#fff"/><path d="M34 244h96l150 0v124l-150-88H60a26 26 0 0 1-26-26z" fill="${PINK}"/><rect x="272" y="100" width="22" height="280" rx="11" fill="${SUN}"/><path d="M130 200v80" stroke="${INK}" stroke-width="6"/>`,
          ),
        ),
      tag: () =>
        W(
          tr('You call everyone over', 'Du holst alle dazu'),
          `${tr(`${N(m.hits)} of your ${N(c.n)} comments tagged someone. Their notifications remember you.`, `In ${N(m.hits)} von ${N(c.n)} Kommentaren hast du jemanden markiert. Bei denen klingelt es ständig.`)}`,
          scene(
            'bell',
            tr('A ringing bell with a badge', 'Eine läutende Glocke'),
            rings(200, 210, 85, '#e5594a') +
              base +
              `<path d="M52 150q-26 60 0 120M348 150q26 60 0 120M84 172q-16 38 0 76M316 172q16 38 0 76" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><g transform="rotate(-9 200 120)"><circle cx="200" cy="98" r="17" fill="none" stroke="#d99a12" stroke-width="10"/><circle cx="200" cy="322" r="25" fill="#d99a12"/><path d="M200 112c62 0 78 50 78 104 0 44 12 62 28 82v20H94v-20c16-20 28-38 28-82 0-54 16-104 78-104z" fill="${SUN}"/><path d="M200 112c62 0 78 50 78 104 0 44 12 62 28 82v20h-62c0-60 6-160-44-206z" fill="#e8ad22"/></g><circle cx="286" cy="132" r="39" fill="${INK}"/><text x="286" y="142" ${lab} class="f" font-size="${m.hits > 99 ? 21 : 28}">${N(m.hits)}</text>`,
          ),
        ),
      night: () => {
        let b = '';
        for (let i = 0; i < 30; i++)
          b += `<circle cx="${((i * 151) % 760) - 180}" cy="${((i * 67) % 260) - 30}" r="${i % 3 ? 1.6 : 2.7}" fill="#fff" opacity=".7"/>`;
        for (let y = 0; y < 9; y++)
          for (let x = 0; x < 8; x++)
            b += brick(
              104 + x * 24 + (y % 2 ? 5 : 0),
              390 - (y + 1) * 16,
              22.6,
              14.6,
              y > 8 ? RED : '#a8326a',
            );
        b +=
          `<path d="M84 250 205 172 326 250z" fill="${RED}"/><path d="M205 172 326 250H205z" fill="#8d1d14"/>` +
          R(222, 284, 52, 52, SUN, 'rx="3"') +
          R(246, 284, 4, 52, INK) +
          R(222, 308, 52, 4, INK) +
          R(134, 284, 46, 52, '#2c3a9b', 'rx="3"') +
          R(155, 284, 4, 52, INK);
        return W(
          tr('You comment after midnight', 'Du kommentierst nach Mitternacht'),
          `${tr(`${N(m.hits)} of your ${N(c.n)} comments were posted between midnight and 5 am. The latest went up at ${m.late}.`, `${N(m.hits)} von ${N(c.n)} Kommentaren kamen zwischen Mitternacht und 5 Uhr. Der späteste um ${m.late} Uhr.`)}`,
          scene(
            'late',
            tr('A house at night with one window still lit', 'Ein Haus bei Nacht mit einem hellen Fenster'),
            `<circle cx="208" cy="138" r="96" fill="#ffffff14"/><circle cx="208" cy="138" r="70" fill="${SUN}"/><circle cx="178" cy="112" r="10" fill="#efc93a"/><circle cx="246" cy="160" r="13" fill="#efc93a"/>` +
              b +
              ground(390, '#0d1136') +
              cat(186, 183, 1.5),
          ),
          'ink',
        );
      },
      again: () =>
        W(
          tr('You have a catchphrase', 'Du hast einen Stammspruch'),
          `${tr(`You posted the same comment ${N(m.hits)} times.`, `Denselben Kommentar hast du ${N(m.hits)}-mal geschrieben.`)}`,
          paper(
            Array.from(
              { length: Math.min(m.hits, 14) },
              (_, i) =>
                `<span class="${i % 4 == 0 ? 'l' : i % 3 == 0 ? 'r' : ''}" style="--r:${[-6, 4, -2, 7, -4][i % 5]}deg;--c:${['#cf3527', '#171c4d', '#1f6f43', '#2c3a9b', '#a8326a'][(i * 2) % 5]}">${txt(m.quote)}</span>`,
            ).join(''),
          ),
        ),
      short: () => {
        const s = [...mask(m.quote)].slice(0, 16).join(''),
          w = Math.max(58, [...s].length * 11 + 30);
        return W(
          tr('You keep it short', 'Du hältst dich kurz'),
          `${tr(`Half of your ${N(c.n)} comments were ${pl(m.mid, 'character')} or fewer.`, `Die Hälfte deiner ${N(c.n)} Kommentare hatte höchstens ${pl(m.mid, 'character')}.`)}`,
          scene(
            'tiny',
            tr('A cat with a very small speech bubble', 'Eine Katze mit sehr kleiner Sprechblase'),
            rings(300, 110, 34, '#ff7a63') +
              cloud(20, 60, 1, '#ffd9d2') +
              base +
              cat(140, 390, 3) +
              `<path d="M242 246l-14 26 30-20z" fill="#fff"/>` +
              R(232, 206, w, 44, '#fff', 'rx="22"') +
              T(232 + w / 2, 234, esc(s), 17, `${lab} style="fill:${INK}"`),
          ),
        );
      },
      long: () =>
        W(
          tr('You write essays', 'Du schreibst Romane'),
          `${tr(`Your typical comment runs to ${N(m.mid)} characters. Here’s one in full.`, `Ein typischer Kommentar von dir hat ${N(m.mid)} Zeichen. Hier ist einer in voller Länge.`)}`,
          `<div class="s"><div class="note">${txt(m.quote)}</div></div>`,
        ),
      top: () =>
        W(
          tr(`You left ${pl(c.n, 'comment')}`, `Du hast ${pl(c.n, 'comment')} geschrieben`),
          c.n > 1
            ? tr('This was one of your longest.', 'Das war einer deiner längsten.')
            : tr('Just the one, but here it is.', 'Nur der eine, aber hier ist er.'),
          `<div class="s"><div class="bub">${txt(m.quote)}</div></div>`,
        ),
      none: () => {
        let b = '';
        for (let r = 0; r < 8; r++)
          for (let k = 0; k < 11; k++)
            b += brick(
              -6 + k * 38 + (r % 2 ? 14 : 0),
              390 - (r + 1) * 20,
              36,
              18,
              ['#ff9d8c', '#fbb5a6', '#ffe1d9'][(k * 2 + r) % 3],
            );
        return W(
          tr('You never said a word', 'Du hast kein Wort gesagt'),
          `${tr(`${N(S.total)} videos, and not one comment from you in this file. You just watch.`, `${N(S.total)} Videos und kein einziger Kommentar von dir in dieser Datei. Du schaust nur.`)}`,
          scene(
            'hush',
            tr('A cat peeking over a brick wall', 'Eine Katze schaut über eine Mauer'),
            rings(200, 170, 70, '#e5594a') +
              ground(390, INK) +
              cat(128, 322, 5) +
              R(-6, 231, 420, 159, '#c9857a') +
              b,
          ),
        );
      },
    };
    return (K[m.k] || K.top)();
  };
  function landing() {
    const D = Array.from({ length: 200 }, (_, i) => 120 + ((i * 7919) % 613) + (i % 7 < 5 ? 150 : 0));
    return (
      sec(
        'sky',
        `${umschalter()}<h1>${tr(`Make your TikTok Wrapped`, `Mach dein TikTok Wrapped`)}</h1><p>${tr('Turn your TikTok data export into a year in review, one card at a time.', 'Mach aus deinen TikTok-Daten einen Jahresrückblick, Karte für Karte.')}</p>${importer(true)}`,
        scene(
          'wl',
          tr('A half-built brick wall with a cat on top', 'Eine halbfertige Ziegelmauer mit einer Katze'),
          rings(325, 120, 34, SUN) +
            cloud(30, 70) +
            ground(400, '#4f9a4d') +
            wall(D, 400, true) +
            cat(120, 227),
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
      rows = Math.ceil(D.length / 14),
      top = 400 - rows * 11.5,
      all = s.on == s.span,
      X = weitereKarten({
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
        R,
        T,
        brick,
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
        `${umschalter()}<h1>${ich() ? tr(`${esc(s.name)}’s ${s.year} on TikTok`, `${esc(s.name)}: dein ${s.year} auf TikTok`) : tr(`Your ${s.year} on TikTok`, `Dein ${s.year} auf TikTok`)}</h1><p>${all ? tr(`You watched something every single day from ${day(s.from)} to ${day(s.days.length - 1)}.`, `Vom ${day(s.from)} bis zum ${day(s.days.length - 1)} hast du jeden einzelnen Tag etwas geschaut.`) : tr(`You watched on ${N(s.on)} of ${N(s.span)} days, with a best run of ${pl(s.streak, 'day')} in a row.`, `Du warst an ${N(s.on)} von ${N(s.span)} Tagen da. Deine längste Serie: ${pl(s.streak, 'day')} am Stück.`)}</p><p id="read" aria-live="polite">${tr('One brick is one day. Darker means more videos. Tap one.', 'Ein Ziegel ist ein Tag. Je dunkler, desto mehr Videos. Tipp einen an.')}</p><p class="knopf">${toggle()} ${streamer()}</p>`,
        scene(
          'wall',
          tr(
            `A wall of ${D.length} bricks, one per day. Darker bricks are days with more videos.`,
            `Eine Mauer aus ${D.length} Ziegeln, einer pro Tag. Dunklere Ziegel sind Tage mit mehr Videos.`,
          ),
          rings(322, 62, 30, SUN) +
            cloud(14, 30) +
            cloud(210, 8, 0.6) +
            ground(400, '#4f9a4d') +
            wall(D, 400, true) +
            cat(272, top + (D.length % 14 && D.length % 14 < 11 ? 11.5 : 0)),
        ),
      ),
    );
    o.push(X.start());
    {
      const m = s.total * 0.065,
        P = TOPS.find((x) => x[0] >= m) || TOPS[7],
        mx = Math.max(m, P[0]),
        y = (v) => 395 - (v / mx) * 335,
        py = y(P[0]),
        ty = y(m),
        pc = Math.round((m / P[0]) * 100),
        h = 395 - py;
      let tw = '';
      const H = 395 - ty,
        rn = Math.max(1, Math.round(H / 9));
      for (let r = 0; r < rn; r++) {
        const by = 395 - ((r + 1) * H) / rn,
          bh = H / rn - 1;
        tw +=
          r % 2
            ? brick(38, by, 11, bh, SUN) + brick(50, by, 22, bh, SUN) + brick(73, by, 11, bh, SUN)
            : brick(38, by, 22.5, bh, SUN) + brick(61.5, by, 22.5, bh, SUN);
      }
      const X = (a, b) => `${a} ${(py + h * b).toFixed(1)}`;
      const mt =
        P[0] < 900
          ? `<path d="M${X(262, 0)}L${X(268, 0.3)} ${X(282, 0.62)} ${X(312, 1)}H212L${X(242, 0.62)} ${X(256, 0.3)}Z" fill="#fff"/><path d="M${X(262, 0)}L${X(268, 0.3)} ${X(282, 0.62)} ${X(312, 1)}H262Z" fill="${PINK}"/>`
          : `<path d="M${X(262, 0)}L${X(296, 0.2)} ${X(312, 0.18)} ${X(356, 0.52)} ${X(374, 0.5)} ${X(470, 1)}H110L${X(176, 0.55)} ${X(196, 0.6)} ${X(236, 0.2)}Z" fill="#8d1d14"/><path d="M${X(262, 0)}L${X(236, 0.2)} ${X(196, 0.6)} ${X(176, 0.55)} ${X(110, 1)}H270L${X(250, 0.62)} ${X(272, 0.4)} ${X(256, 0.22)}Z" fill="#ff9d8c"/><path d="M${X(262, 0)}L${X(296, 0.2)} ${X(312, 0.18)} ${X(326, 0.29)} ${X(306, 0.34)} ${X(294, 0.29)} ${X(280, 0.38)} ${X(266, 0.28)} ${X(248, 0.36)} ${X(238, 0.28)} ${X(222, 0.34)} ${X(236, 0.2)}Z" fill="#fff"/>`;
      o.push(
        sec(
          'red',
          `${tr(`<h2>You got through ${N(s.total)} videos</h2><p>That’s about ${N(s.total / s.span)} a day. Stack a real brick for each one and the tower ${pc > 100 ? `is ${(m / P[0]).toFixed(1)} times as tall as ${P[1]}` : `gets ${pc}% of the way up ${P[1]}`}.</p>`, `<h2>Du hast ${N(s.total)} Videos gesehen</h2><p>Das sind rund ${N(s.total / s.span)} am Tag. Mit einem echten Ziegel pro Video ${pc > 100 ? `wird der Turm ${(m / P[0]).toFixed(1).replace('.', ',')}-mal so hoch wie der Mount Everest` : `erreicht der Turm ${pc} % der Höhe ${P[2]}`}.</p>`)}`,
          scene(
            'peak',
            tr(
              `A brick tower of ${N(m)} metres beside ${P[1]}, ${N(P[0])} metres`,
              `Ein Ziegelturm mit ${N(m)} Metern neben ${P[3]}, ${N(P[0])} Meter`,
            ),
            rings(150, 130, 34, '#ff7a63') +
              `<path d="M-3000 395V330L-200 300-60 340 40 290 130 345 230 300 420 350 560 300 3000 340V395Z" fill="#a82217"/>` +
              mt +
              tw +
              cloud(150, 215, 0.7, '#ffd9d2') +
              cloud(300, 265, 0.9, '#ffd9d2') +
              cloud(-20, 250, 0.6, '#ffd9d2') +
              ground(395, INK) +
              T(94, Math.max(ty + 14, 22), tr('Your tower', 'Dein Turm')) +
              T(94, Math.max(ty + 32, 40), N(m) + ' m') +
              T(P[0] < 900 ? 285 : 290, py + 6, esc(tr(P[1].replace(/^the /, ''), P[3]))) +
              T(P[0] < 900 ? 285 : 290, py + 24, N(P[0]) + ' m'),
          ),
        ),
      );
    }
    o.push(X.vorjahr());
    {
      const mx = Math.max(...s.months, 1),
        MN = 'JFMAMJJASOND',
        best = s.months.indexOf(mx),
        full = Array.from({ length: 12 }, (_, i) =>
          new Date(2000, i, 1).toLocaleDateString(LOC(), { month: 'long' }),
        );
      let b = '';
      s.months.forEach((n, i) => {
        const x = 5 + i * 32.6,
          h = (n / mx) * 255,
          y = 385 - h,
          c = i == best ? RED : [INK, '#2c3a9b', '#e0688a'][i % 3];
        if (n) {
          b +=
            R(x, y, 29, h, c) +
            R(x + 22, y, 7, h, '#000', 'opacity=".18"') +
            (i % 3 == 0
              ? `<path d="M${x + 4} ${y}l10.5-13 10.5 13z" fill="${c}"/>`
              : i % 3 == 1
                ? R(x + 6, y - 7, 17, 7, c)
                : '');
          for (let wy = y + 9; wy < 374; wy += 14)
            for (let k = 0; k < 2; k++)
              b += R(
                x + 4.5 + k * 9,
                wy,
                5.5,
                7,
                (i * 5 + k * 3 + Math.round(wy)) % 4 ? SUN : '#fff',
                'opacity=".9"',
              );
          b += T(x + 14.5, y - (i % 3 == 0 ? 18 : i % 3 == 1 ? 12 : 6), n, 14, 'text-anchor="middle"');
        }
        b += T(x + 14.5, 406, MN[i], 15, 'text-anchor="middle" fill="#fff" style="fill:#fff"');
      });
      o.push(
        sec(
          'sun',
          `${tr(`<h2>That took about ${s.hrs >= 72 ? `${Math.round(s.hrs / 24)} full days` : pl(s.hrs, 'hour')}</h2><p>${s.hrs >= 72 ? `Around ${N(s.hrs)} hours in total. ` : ''}${full[best]} was the tallest, at ${pl(mx, 'hour')}.</p>`, `<h2>Das waren rund ${s.hrs >= 72 ? `${Math.round(s.hrs / 24)} volle Tage` : pl(s.hrs, 'hour')}</h2><p>${s.hrs >= 72 ? `Insgesamt etwa ${N(s.hrs)} Stunden. ` : ''}Am höchsten ragt der ${full[best]}: ${pl(mx, 'hour')}.</p>`)}`,
          scene(
            'city',
            tr('Estimated hours per month as a skyline: ', 'Geschätzte Stunden pro Monat als Skyline: ') +
              s.months.map((n, i) => full[i] + ' ' + n).join(', '),
            rings(300, 150, 58, '#ff9b52') +
              cloud(30, 70, 0.8, '#fff6cf') +
              b +
              ground(385, INK).replace('/>', ' style="mix-blend-mode:normal"/>') +
              s.months
                .map((n, i) =>
                  T(5 + i * 32.6 + 14.5, 406, MN[i], 15, 'text-anchor="middle" style="fill:#fff"'),
                )
                .join(''),
          ),
        ),
      );
    }
    o.push(X.daumen());
    {
      const [pk, tt] = why(),
        mx = s.hours[pk],
        pt = (r, a) => `${(200 + r * Math.sin(a)).toFixed(1)} ${(205 - r * Math.cos(a)).toFixed(1)}`;
      let b = '';
      for (let i = 0; i < 26; i++)
        b += `<circle cx="${((i * 151) % 700) - 150}" cy="${((i * 97) % 470) - 20}" r="${i % 3 ? 1.6 : 2.6}" fill="#fff" opacity=".55"/>`;
      b += `<circle cx="200" cy="205" r="164" fill="#222a6b"/><circle cx="200" cy="205" r="113" fill="none" stroke="#ffffff30" stroke-width="1.5"/>`;
      s.hours.forEach((n, h) => {
        const a = ((h - 0.5) * Math.PI) / 12 + 0.025,
          e = ((h + 0.5) * Math.PI) / 12 - 0.025,
          r = 66 + (n / mx) * 96,
          c = h == pk ? SUN : h < 5 || h > 21 ? '#6f7ff0' : h < 11 ? PINK : h < 18 ? SKY : '#ff8a78';
        b += `<path d="M${pt(62, a)}L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, e)}L${pt(62, e)}A62 62 0 0 0 ${pt(62, a)}Z" fill="${c}"/>`;
      });
      b +=
        `<circle cx="200" cy="205" r="56" fill="#fff"/><text x="200" y="207" text-anchor="middle" class="f" font-size="23" style="fill:${INK}">${String(pk).padStart(2, '0')}:00</text>` +
        T(200, 226, tr('peak hour', 'Stoßzeit'), 13, `text-anchor="middle" style="fill:${INK}"`) +
        [
          [0, 200, 32],
          [6, 383, 211],
          [12, 200, 391],
          [18, 17, 211],
        ]
          .map(([h, x, y]) => T(x, y, String(h).padStart(2, '0'), 17, 'text-anchor="middle"'))
          .join('');
      o.push(
        sec(
          'ink',
          `<h2>${tt}</h2><p>${tr(`${N(mx)} videos started in the hour from ${pk}:00. You average ${N(s.wk)} on a weekday and ${N(s.we)} on a weekend day.`, `${N(mx)} Videos hast du zwischen ${pk} und ${pk + 1} Uhr gestartet. Unter der Woche sind es im Schnitt ${N(s.wk)} am Tag, am Wochenende ${N(s.we)}.`)}</p>`,
          scene(
            'clock',
            tr(
              `Videos by hour on a 24-hour clock, peaking at ${pk}:00`,
              `Videos pro Stunde auf einer 24-Stunden-Uhr, die meisten um ${pk} Uhr`,
            ),
            b,
            1,
          ),
        ),
      );
    }
    o.push(X.woche());
    {
      const pile = (n, x, w, base, c) => {
          const bw = w / c,
            bh = bw * 0.6,
            p = ['', '', ''];
          for (let i = 0; i < n; i++) {
            const r = Math.floor(i / c);
            p[(i * 7 + r * 3) % 3] +=
              `M${(x + (i % c) * bw + (r % 2 ? bw / 2 : 0)).toFixed(1)} ${(base - (r + 1) * bh).toFixed(1)}h${(bw * 0.9).toFixed(1)}v${(bh * 0.84).toFixed(1)}h-${(bw * 0.9).toFixed(1)}z`;
          }
          return p.map((d, i) => `<path d="${d}" fill="${['#cf3527', '#b62a1d', '#e0594a'][i]}"/>`).join('');
        },
        [a, n] = s.max,
        [b, k] = s.min,
        c = Math.max(14, Math.round(Math.sqrt(n * 0.68)));
      o.push(
        sec(
          'pink',
          `<h2>${day(a)}: ${pl(n, 'video')}</h2><p>${tr(`Your biggest day of the year. On ${day(b)} you managed ${k < 2 ? 'just one' : 'only ' + N(k)}. Same size bricks, very different piles.`, `Dein stärkster Tag des Jahres. Am ${day(b)} waren es nur ${N(k)}. Gleich große Ziegel, sehr verschiedene Stapel.`)}</p>`,
          scene(
            'pile',
            tr(`${n} small bricks piled up beside ${k}`, `${n} kleine Ziegel neben ${k}`),
            rings(330, 110, 30, '#ff94a6') +
              cloud(250, 40, 0.9) +
              cloud(-10, 20, 0.7) +
              R(8, 372, 250, 8, '#8a5a2b') +
              [20, 120, 225].map((x) => R(x, 380, 18, 10, '#6d441d')).join('') +
              pile(n, 14, 232, 372, c) +
              ground(390, '#8d1d14') +
              pile(Math.min(k, c * 3), 296, 232, 390, c) +
              cat(348, 390, 1.15).replace(/^/, '') +
              T(133, 410, day(a), 15, 'text-anchor="middle" style="fill:#fff"') +
              T(326, 410, day(b), 15, 'text-anchor="middle" style="fill:#fff"'),
          ),
        ),
      );
    }
    o.push(X.sitzung(), X.pause(), X.festtage());
    if (s.search?.list.length)
      o.push(
        sec(
          'sky',
          `${tr(`<h2>Explain these searches</h2><p>You made ${N(s.search.n)} this year. Tap × to hide any you’d rather keep to yourself.</p>`, `<h2>Was hast du da gesucht?</h2><p>${s.search.n == 1 ? 'Eine Suche' : N(s.search.n) + ' Suchen'} in diesem Jahr. Mit × blendest du aus, was niemand sehen soll.</p>`)}`,
          `<div class="s"><ul id="q" class="q">${s.search.list.map(([t, n, d], i) => `<li><svg viewBox="0 0 22 22" width="22" aria-hidden="true"><circle cx="9" cy="9" r="6.5" fill="none" stroke="${RED}" stroke-width="3"/><path d="m14 14 6 6" stroke="${RED}" stroke-width="3.5" stroke-linecap="round"/></svg><span>${txt(t)}<small>${esc([note(n), d == null ? '' : day(d)].filter((x) => x).join(', '))}</small></span><button data-x="${i}" aria-label="${tr('Hide this search', 'Diese Suche ausblenden')}">×</button></li>`).join('')}</ul></div>`,
        ),
      );
    o.push(X.woerter(), X.nachtsuche());
    if (s.comments?.moods?.length) o.push(chat(s.comments));
    if (s.replay) {
      const r = s.replay,
        k = Math.min(r.n, 60),
        big = [...r.on].sort((a, b) => b[1] - a[1])[0];
      let b = '';
      let q = [];
      r.on.forEach(([d, n]) => {
        for (let i = 0; i < n; i++) q.push(d);
      });
      q = q.slice(0, k);
      q.forEach((d, i) => {
        const a = ((i + 0.5) / k) * 330 + 15,
          w = Math.min(26, ((2 * Math.PI * 135) / k) * 0.78);
        b += `<g transform="rotate(${a} 200 200)">${brick(200 - w / 2, 38, w, 44, d == big[0] ? RED : INK)}</g>`;
      });
      b += `<path d="M190 28 222 60 190 92Z" fill="${INK}"/><circle cx="200" cy="200" r="92" fill="#fff"/><circle cx="200" cy="200" r="92" fill="none" stroke="${INK}" stroke-width="6"/><path d="M176 158v62l54-31z" fill="${RED}" stroke="${RED}" stroke-width="8" stroke-linejoin="round"/><text x="200" y="262" text-anchor="middle" class="f" font-size="21">${tr(r.n + ' plays', r.n + '-mal')}</text>`;
      const last = r.on[r.on.length - 1][0],
        one = r.on.length == 1;
      o.push(
        sec(
          'sun',
          `${tr(`<h2>You played one video ${r.n} times</h2><p>${one ? `All of them on ${day(big[0])}.` : `${pl(big[1], 'play')} came on ${day(big[0])} alone, shown in red. The last was on ${day(last)}.`}`, `<h2>Ein Video lief ${r.n}-mal</h2><p>${one ? `Und zwar alles am ${day(big[0])}.` : `Allein am ${day(big[0])} waren es ${N(big[1])}, hier in Rot. Zuletzt lief es am ${day(last)}.`}`)} <a href="https://www.tiktokv.com/share/video/${esc(r.id)}/" target="_blank" rel="noopener">${tr(`Watch it again`, `Noch einmal ansehen`)}</a></p>`,
          scene(
            'loop',
            tr(
              `A loop of ${k} bricks, one for each play`,
              `Ein Kreis aus ${k} Ziegeln, einer pro Wiedergabe`,
            ),
            rings(200, 200, 95, '#ffb84d') + b,
            1,
          ),
        ),
      );
    }
    if (s.age && s.age.fast[0] < 86400) {
      const [sec0, fd] = s.age.fast,
        od = new Date(s.age.old[0]),
        L =
          sec0 < 60
            ? [sec0, tr('seconds', 'Sekunden')]
            : sec0 < 3600
              ? [Math.round(sec0 / 60), sec0 < 90 ? tr('minute', 'Minute') : tr('minutes', 'Minuten')]
              : [Math.round(sec0 / 3600), tr('hours', 'Stunden')],
        fr = Math.min(L[0] / (sec0 >= 3600 ? 24 : 60), 0.999),
        a = fr * 2 * Math.PI,
        x = 125 + 66 * Math.sin(a),
        y = 205 - 66 * Math.cos(a),
        yr = Math.floor((new Date(S.year, 0, 1 + s.age.old[1]) - od) / 31557600000);
      o.push(
        sec(
          'ink',
          `<h2>${s.age.fresh >= 0.1 ? tr('You like it fresh', 'Du magst es frisch') : tr('You like the classics', 'Du magst Klassiker')}</h2><p>${tr(`${Math.round(s.age.fresh * 100)}% of the videos you saw were less than a day old. Your quickest catch, on ${day(fd)}, had existed for ${L[0]} ${L[1]}. Your oldest find ${yr > 0 ? `was ${pl(yr, 'year')} old` : 'was from this year'}.`, `${Math.round(s.age.fresh * 100)} % der Videos waren weniger als einen Tag alt. Dein schnellster Fund, am ${day(fd)}, war erst ${L[0]} ${L[1]} alt. Dein ältester ${yr > 0 ? `war schon ${pl(yr, 'year')} alt` : 'war auch von diesem Jahr'}.`)}</p>`,
          scene(
            'watch',
            tr(
              `A stopwatch at ${L[0]} ${L[1]} and a calendar page from ${od.toDateString()}`,
              `Eine Stoppuhr bei ${L[0]} ${L[1]} und ein altes Kalenderblatt`,
            ),
            R(-3000, 340, 7000, 3000, '#8d1d14') +
              R(-3000, 340, 7000, 9, '#cf3527') +
              R(113, 92, 24, 22, '#c9cfe8') +
              R(102, 80, 46, 15, RED, 'rx="4"') +
              `<circle cx="125" cy="205" r="98" fill="#c9cfe8"/><circle cx="125" cy="205" r="84" fill="#fff"/><path d="M125 205V139A66 66 0 ${fr > 0.5 ? 1 : 0} 1 ${x} ${y}Z" fill="${SUN}"/>` +
              Array.from(
                { length: 12 },
                (_, i) =>
                  `<path d="M125 128v10" stroke="${INK}" stroke-width="4" transform="rotate(${i * 30} 125 205)"/>`,
              ).join('') +
              `<path d="M125 205L${x} ${y}" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><circle cx="125" cy="205" r="8" fill="${INK}"/><path d="M75 335l14-38M175 335l-14-38" stroke="#c9cfe8" stroke-width="13" stroke-linecap="round"/><g transform="rotate(4 320 270)">${R(258, 196, 120, 146, '#d9c49a', 'rx="4"')}${R(252, 190, 120, 146, '#fff3d6', 'rx="4"')}${R(252, 190, 120, 34, RED, 'rx="4"')}<circle cx="280" cy="190" r="6" fill="#c9cfe8"/><circle cx="344" cy="190" r="6" fill="#c9cfe8"/><g text-anchor="middle">${T(312, 213, od.toLocaleDateString(LOC(), { month: 'long' }), 16, 'style="fill:#fff"')}<text x="312" y="280" class="f" font-size="48" style="fill:${INK}">${od.getDate()}</text>${T(312, 316, od.getFullYear(), 21, `style="fill:${INK}"`)}</g></g>` +
              T(125, 385, tr(`${L[0]} ${L[1]} old`, `${L[0]} ${L[1]} alt`), 17, 'text-anchor="middle"') +
              T(316, 385, tr('Your oldest find', 'Ältester Fund'), 17, 'text-anchor="middle"'),
          ),
        ),
      );
    }
    o.push(X.schatz());
    if (s.friend && s.friend.n >= 10 && s.friend.sent + s.friend.got) {
      const f = s.friend,
        tot = f.sent + f.got || 1,
        tilt = -Math.max(-13, Math.min(13, ((f.sent - f.got) / tot) * 26)),
        m = Math.max(f.sent, f.got, 1),
        load = (n, x, c) => {
          let b = '';
          const k = n ? Math.max(1, Math.round((n / m) * 18)) : 0;
          for (let i = 0; i < k; i++) {
            const r = Math.floor(i / 3);
            b += brick(x - 45 + (i % 3) * 30 + (r % 2 ? 5 : 0), 268 - (r + 1) * 17, 28.5, 15.5, c);
          }
          return b;
        };
      o.push(
        sec(
          'pink',
          `${tr(`<h2>Your TikTok person is ${at(f.h)}</h2><p>${N(f.n)} messages since ${day(f.since)}${f.streak > 6 ? `, with ${N(f.streak)} days in a row${f.live ? ' and counting' : ' at your best'}` : ''}. You sent ${N(f.sent)} videos and got ${N(f.got)} back.</p>`, `<h2>Dein TikTok-Mensch ist ${at(f.h)}</h2><p>${N(f.n)} Nachrichten seit dem ${day(f.since)}${f.streak > 6 ? `, ${f.live ? `zuletzt ${N(f.streak)} Tage am Stück` : `bis zu ${N(f.streak)} Tage am Stück`}` : ''}. Videos: ${N(f.sent)} geschickt, ${N(f.got)} bekommen.</p>`)}${f.next.length ? `<p>${tr('Next: ', 'Danach: ')}${f.next.map(([h, n]) => `${at(h)} ${tr('with', 'mit')} ${N(n)}`).join(tr(' and ', ' und '))}.</p>` : ''}<p>${streamer()}</p>`,
          scene(
            'saw',
            tr(
              `A seesaw with ${f.sent} videos on your side and ${f.got} on theirs`,
              `Eine Wippe mit ${f.sent} Videos auf deiner Seite und ${f.got} gegenüber`,
            ),
            rings(200, 110, 34, '#fff') +
              cloud(20, 80, 0.8) +
              cloud(300, 60, 0.7) +
              ground(370, INK) +
              `<g id="plank" data-a="${tilt}" style="transform-origin:200px 280px;transition:transform 1.1s cubic-bezier(.3,1.5,.5,1);transform:rotate(${tilt}deg)">${load(f.sent, 70, RED)}${load(f.got, 330, '#2c3a9b')}${R(8, 268, 384, 14, '#8a5a2b', 'rx="5"')}${R(8, 268, 384, 4, '#c08a50', 'rx="2"')}</g><path d="M200 280 238 370H162Z" fill="#fff"/><path d="M200 280 238 370H200Z" fill="#e6d5da"/><circle cx="200" cy="280" r="8" fill="${INK}"/>` +
              T(70, 400, tr('You ', 'Du ') + N(f.sent), 18, 'text-anchor="middle" style="fill:#fff"') +
              T(330, 400, tr('Them ', 'Zurück ') + N(f.got), 18, 'text-anchor="middle" style="fill:#fff"'),
          ),
        ),
      );
    }
    o.push(X.treue());
    if (s.gifts) {
      const g = s.gifts,
        m = Math.max(...g.on.map((x) => x[1])),
        W = 400 / g.on.length;
      let b = '';
      g.on.forEach(([d, n], i) => {
        const x = W * (i + 0.5),
          k = Math.max(1, Math.round((n / m) * 17)),
          rx = Math.min(56, W * 0.4);
        for (let j = 0; j < k; j++) {
          const y = 362 - j * 13,
            xx = x + [0, 3, -2, 2, -3][j % 5];
          b += `<path d="M${xx - rx} ${y - 11}v10a${rx} 15 0 0 0 ${2 * rx} 0v-10z" fill="${j % 2 ? '#d99a12' : '#e8ad22'}"/><ellipse cx="${xx}" cy="${y - 11}" rx="${rx}" ry="15" fill="${SUN}"/>`;
          if (j == k - 1)
            b += `<ellipse cx="${xx}" cy="${y - 11}" rx="${rx * 0.72}" ry="10" fill="none" stroke="#d99a12" stroke-width="3"/><text x="${xx}" y="${y - 38}" text-anchor="middle" class="f" font-size="${g.on.length > 2 ? 18 : 27}">${N(n)}</text>`;
        }
        b += T(x, 402, day(d), g.on.length > 2 ? 13 : 17, 'text-anchor="middle" style="fill:#fff"');
      });
      o.push(
        sec(
          'sky',
          `${tr(`<h2>You threw ${N(g.n)} coins at ${g.people == 1 ? at(g.to) : `${g.people} creators`}</h2><p>${g.people == 1 ? 'Every gift you sent this year went to one person' : `${at(g.to)} got the most, ${N(g.toN)}`}, ${g.evenings == 1 ? 'all on one day' : `on just ${N(g.evenings)} days`}.</p>`, `<h2>${N(g.n)} Münzen für ${g.people == 1 ? at(g.to) : `${g.people} Creator`}</h2><p>${g.people == 1 ? 'Alle deine Geschenke gingen an eine einzige Person' : `Am meisten bekam ${at(g.to)}, nämlich ${N(g.toN)}`}, ${g.evenings == 1 ? 'alles an einem Tag' : `verteilt auf ${N(g.evenings)} Tage`}.</p>`)}`,
          scene(
            'coins',
            tr('Stacks of coins gifted by date', 'Münzstapel nach Datum'),
            cloud(20, 60, 0.9) + cloud(290, 30, 0.7) + ground(375, INK) + b,
          ),
        ),
      );
    }
    o.push(
      X.zuschauen(),
      X.sendung(),
      X.publikum(),
      X.herzen(),
      X.sendeplan(),
      X.posts(),
      X.treppchen(),
      X.uploads(),
      X.verlauf(),
      X.fans(),
    );
    {
      const [ty, wy] = type(),
        L = [
          [tr('Videos watched', 'Videos gesehen'), N(s.total)],
          [tr('Hours, roughly', 'Stunden, ungefähr'), N(s.hrs)],
          [tr('Best daily run', 'Längste Serie'), pl(s.streak, 'day')],
          [tr('Biggest day', 'Stärkster Tag'), N(s.max[1])],
          s.search && [tr('Searches', 'Suchen'), N(s.search.n)],
          [tr('Videos saved', 'Videos gespeichert'), N(s.saved)],
          s.likes && [
            tr('Likes since ', 'Likes seit ') +
              new Date(s.year, 0, 1 + s.likes.since).toLocaleDateString(LOC(), {
                day: 'numeric',
                month: 'short',
              }),
            N(s.likes.n),
          ],
          [tr('Peak hour', 'Stoßzeit'), why()[0] + ':00'],
        ].filter((x) => x);
      const strip = `<svg viewBox="0 0 382 47" aria-hidden="true">${R(0, 0, 382, 47, SKY)}<g transform="translate(-9 -12)">${wall(D.slice(-56), 59, false)}</g></svg>`;
      S.sum = { ty, wy, L };
      o.push(
        sec(
          'sun',
          '',
          `<div class="s solo"><div id="card">${strip}<div><p>${ich() ? esc(s.name) + ', ' + tr('your', 'dein') : tr('Your', 'Dein')} ${tr(`${s.year} type is`, `Typ ${s.year}:`)}</p><h2>${ty}</h2><p>${wy}</p><dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>${s.wink ? `<p>${esc(s.wink[lang])}</p>` : ''}<div class="acts"><button id="mk">${tr(`Turn into a picture`, `In ein Bild verwandeln`)}</button></div></div>`,
        ).replace('<div class="t"></div>', ''),
      );
      o.push(
        sec(
          'sky',
          `${umschalter()}${tr(`<h2>Make another one</h2>`, `<h2>Mach noch eins</h2>`)}${(s.others || []).length ? `<p>${tr('Your file also covers', 'In deiner Datei steckt auch')} ${s.others.map((y) => `<button class="lite" data-year="${y}">${y}</button>`).join(' ')}</p>` : ''}${importer(false)}<details><summary>${tr('How this was counted', 'So wurde gezählt')}</summary>${tr(`<p>A video counts each time it appears in the watch history, even if you swiped past. ${N(s.uniq)} of them were different. Times use this device’s time zone.</p><p>TikTok doesn’t export watch time. Hours are estimated from the gap between videos: at most 2 minutes each, and gaps over 10 minutes count as a break.</p><p>TikTok may only include your most recent likes. A video’s age comes from the date built into its ID. A brick is 6.5 cm high.</p>`, `<p>Ein Video zählt jedes Mal, wenn es im Wiedergabeverlauf steht, auch wenn du weitergewischt hast. ${N(s.uniq)} davon waren verschieden. Die Uhrzeiten richten sich nach der Zeitzone dieses Geräts.</p><p>TikTok liefert keine Wiedergabezeit. Die Stunden sind aus den Abständen zwischen den Videos geschätzt: höchstens 2 Minuten pro Video, und ab 10 Minuten zählt es als Pause.</p><p>TikTok liefert möglicherweise nur die neuesten Likes. Das Alter eines Videos steckt in seiner ID. Ein Ziegel ist 6,5 cm hoch.</p>`)}</details><p><button class="lite" data-weg>${tr('Clear my data now', 'Meine Daten jetzt löschen')}</button></p>`,
          scene(
            'end',
            tr('A cat beside a small pile of bricks', 'Eine Katze neben ein paar Ziegeln'),
            cloud(40, 250, 0.8) +
              ground(395, '#4f9a4d') +
              wall(D.slice(0, 20), 395, false) +
              cat(330, 395, 1.4),
          ),
        ),
      );
    }
    return o.join('');
  }
  function draw(top = true) {
    document.documentElement.lang = lang;
    $('pic').querySelector('p').textContent = tr('Your picture is ready.', 'Dein Bild ist fertig.');
    $('shut').textContent = tr('Close', 'Schließen');
    $('save').textContent = tr('Save or share', 'Speichern oder teilen');
    $('pic').querySelector('img').alt = tr('Your Wrapped card', 'Deine Wrapped-Karte');
    $('file').setAttribute('aria-label', tr('TikTok export file', 'TikTok-Datei'));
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
    try {
      say(tr('Reading your file…', 'Deine Datei wird gelesen…'));
      await tick();
      const t = {},
        rest = [];
      let j = null;
      const json = (s) => {
          const o = JSON.parse(s.replace(/^\uFEFF/, ''));
          if (!j || fromJSON(o).watch.length) j = o;
        },
        take = async (name, read, own) => {
          if (/\.json$/i.test(name)) return json(await read());
          if (own && /^\uFEFF?\s*\{/.test(await own())) return json(await read());
          const n = name.replace(/_/g, ' ').replace(/\s*(\(\d+\)|\d)?\.txt$/i, '.txt');
          let hit = 0;
          for (const k in WANT)
            if (WANT[k].test(n)) {
              hit = 1;
              t[k] ??= await read();
            }
          if (!hit && /\.txt$/i.test(n)) rest.push([name, read]);
        };
      for (const f of files) {
        if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
          if (!self.JSZip)
            throw Error(
              tr(
                'The unzip tool didn’t load. Check your connection, or unpack the .zip and choose the files inside.',
                'Das Entpacken hat nicht geladen. Prüf deine Verbindung oder entpack die .zip und wähl die Dateien darin aus.',
              ),
            );
          let z;
          try {
            z = await JSZip.loadAsync(f);
          } catch {
            throw Error(
              tr(
                'That .zip couldn’t be opened. Download it from TikTok again.',
                'Diese .zip lässt sich nicht öffnen. Lad sie noch einmal bei TikTok herunter.',
              ),
            );
          }
          if (Object.keys(z.files).some((n) => /(^|\/)your_instagram_activity\//.test(n)))
            throw Error(
              tr(
                'That’s an Instagram export. Tap Instagram at the top, then choose it there.',
                'Das ist ein Instagram-Export. Tippe oben auf Instagram und wähle ihn dort aus.',
              ),
            );
          for (const e of Object.values(z.files))
            if (!e.dir && !/__MACOSX/.test(e.name)) await take(e.name, () => e.async('string'));
        } else
          await take(
            f.name,
            () => f.text(),
            () => f.slice(0, 200).text(),
          );
      }
      say(tr('Counting your videos…', 'Deine Videos werden gezählt…'));
      await tick();
      raw = j && !t.watch ? fromJSON(j) : fromText(t);
      if (!raw.watch.length && !j) {
        const A = [];
        for (const [name, read] of rest) A.push({ name, text: await read() });
        const g = guessText(A);
        for (const k in g) if (!raw[k]?.length) raw[k] = g[k];
      }
      if (!raw.watch.length)
        throw Error(
          tr(
            'There’s no watch history in that file. Request it from TikTok again with all data selected.',
            'In dieser Datei ist kein Wiedergabeverlauf. Fordere sie bei TikTok noch einmal an und wähle alle Daten aus.',
          ),
        );
      await auswerten();
    } catch (e) {
      say(
        e instanceof SyntaxError
          ? tr(
              'That .json file is damaged. Download it from TikTok again.',
              'Diese .json-Datei ist beschädigt. Lad sie noch einmal bei TikTok herunter.',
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
    const f = new File([pic], `tt-wrapped-${S.year}.png`, { type: 'image/png' });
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
    x.fillText(tr('on TikTok', 'auf TikTok'), 70, 280);
    const D = S.days.slice(S.from),
      v = D.filter((n) => n).sort((a, b) => a - b),
      q = [0.15, 0.4, 0.7, 0.9, 0.98].map((p) => v[Math.floor(p * v.length)] || 0);
    b('#c9a79f', 0, 410, 1080, 300);
    D.slice(-190).forEach((n, i) => {
      const r = Math.floor(i / 19),
        X = (i % 19) * 58 - (r % 2 ? 29 : 0),
        Y = 680 - r * 30;
      b(cols[n ? q.filter((c) => n >= c).length : 0], X, Y, 54, 26);
      b('#ffffff50', X, Y, 54, 6);
      b('#00000033', X, Y + 21, 54, 5);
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
      x.fillStyle = '#ffd9d2';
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
      $('read').textContent = `${day(i, 1)}: ${pl(S.days[i], 'video')}`;
      document.querySelector('#wall [stroke]')?.removeAttribute('stroke');
      b.setAttribute('stroke', INK);
      b.setAttribute('stroke-width', '2');
    } else if (t.dataset.w ?? t.dataset.n) {
      (t.dataset.w ? S.x.words : S.x.night.list).splice(+(t.dataset.w ?? t.dataset.n), 1);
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
    else if ('mood' in t.dataset) {
      S.mood = ((S.mood || 0) + 1) % S.comments.moods.length;
      const y = scrollY;
      draw(false);
      scrollTo({ top: y, behavior: 'instant' });
    } else if ('hide' in t.dataset) {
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
