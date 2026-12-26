// Weitere Karten: persönliche Seiten und Seiten für Streamer.
// Jede Funktion gibt eine fertige Karte zurück oder '' wenn die Daten fehlen.
function weitereKarten(h) {
  const { S, tr, N, esc, day, at, pl, lang, R, T, brick, ground, cloud, cat, rings, scene, sec, farben } = h;
  const { INK, RED, SKY, PINK, SUN } = farben;
  const x = S.x || {},
    mid = 'text-anchor="middle"',
    weiss = `${mid} style="fill:#fff"`,
    dunkel = `${mid} style="fill:${INK}"`;
  const F = (px, py, s, z, o = '') => `<text x="${px}" y="${py}" class="f" font-size="${z}" ${o}>${s}</text>`;
  const kopf = (en, de, pen, pde) => `<h2>${tr(en, de)}</h2><p>${tr(pen, pde)}</p>`;
  const sterne = (n = 26) =>
    Array.from(
      { length: n },
      (_, i) =>
        `<circle cx="${((i * 151) % 760) - 180}" cy="${((i * 67) % 230) - 30}" r="${i % 3 ? 1.6 : 2.7}" fill="#fff" opacity=".7"/>`,
    ).join('');
  const link = (id) =>
    `<a href="https://www.tiktokv.com/share/video/${esc(id)}/" target="_blank" rel="noopener">${tr('Watch it again', 'Noch einmal ansehen')}</a>`;
  const tage = tr('Mon Tue Wed Thu Fri Sat Sun', 'Mo Di Mi Do Fr Sa So').split(' ');
  const tageLang = Array.from({ length: 7 }, (_, i) =>
    new Date(2001, 0, 1 + i).toLocaleDateString(lang == 'de' ? 'de-DE' : 'en-GB', { weekday: 'long' }),
  );
  const dauer = (m) =>
    m < 60
      ? `${N(m)} ${tr('minutes', 'Minuten')}`
      : `${N(Math.floor(m / 60))} ${tr('h', 'Std.')}${m % 60 && m < 6000 ? ` ${m % 60} min` : ''}`;
  // Eine Katze, die beliebig lang werden kann
  const langkatze = (px, base, H, c) => {
    const t = base - H;
    return `<path d="M${px + 14} ${base - 5}q16 0 12-20" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M${px - 16} ${base}V${t + 16}L${px - 17} ${t - 8}l9 7h16l9-7L${px + 16} ${t + 16}V${base}z" fill="${c}"/><circle cx="${px - 7}" cy="${t + 13}" r="2.8" fill="${SUN}"/><circle cx="${px + 7}" cy="${t + 13}" r="2.8" fill="${SUN}"/><path d="M${px - 3} ${t + 20}h6l-3 3z" fill="${PINK}"/>`;
  };
  const herz = (px, py, k, c) =>
    `<path transform="translate(${px} ${py})scale(${k})" d="M0 9C-14-1-9-12-3-10-1-9.5 0-7 0-7s1-2.5 3-3C9-12 14-1 0 9z" fill="${c}"/>`;

  return {
    start() {
      if (!x.first) return '';
      const [a, m, z] = x.first;
      const schild = (px, H, p, c) =>
        R(px - 5, 390 - H, 10, H, '#8a5a2b') +
        R(px - 54, 390 - H - 8, 108, 62, c, 'rx="7"') +
        `<g ${mid}>${F(px, 390 - H + 20, N(p.nr), 17, `style="fill:#fff"`)}${T(px, 390 - H + 41, day(p.d), 13, `style="fill:#fff"`)}</g>`;
      return sec(
        'pink',
        kopf(
          'It started with one video',
          'Mit einem Video fing es an',
          `On ${day(a.d)} at ${a.t} you opened the first one. ${link(a.id)}`,
          `Am ${day(a.d)} um ${a.t} Uhr lief das erste. ${link(a.id)}`,
        ) + `<p>${tr(`Number ${N(m.nr)} came on ${day(m.d)}.`, `Nummer ${N(m.nr)} kam am ${day(m.d)}.`)}</p>`,
        scene(
          'start',
          tr('Three signposts along a road', 'Drei Wegweiser an einer Straße'),
          rings(320, 70, 34, '#fff') +
            cloud(20, 60, 0.9) +
            ground(330, '#4f9a4d') +
            `<path d="M-60 420C80 400 120 372 200 368S330 350 470 334V420z" fill="#c9a79f"/>` +
            schild(66, 120, a, RED) +
            schild(200, 165, m, '#2c3a9b') +
            schild(334, 210, z, INK) +
            cat(100, 408, 1.1),
        ),
      );
    },

    daumen() {
      if (!x.swipe || x.swipe.km < 0.1) return '';
      const km = x.swipe.km,
        zahl = km.toLocaleString(lang == 'de' ? 'de-DE' : 'en-GB', {
          maximumFractionDigits: km < 10 ? 1 : 0,
        }),
        pr = Math.round(x.swipe.kurz * 100);
      let t = R(150, 232, 3000, 62, '#fff');
      for (let i = 0; i < 40; i++)
        t +=
          R(168 + i * 15, 232, 2.5, i % 5 ? 14 : 28, INK) +
          (i % 5 == 0 && i ? T(168 + i * 15, 281, i / 5, 14, dunkel) : '');
      return sec(
        'red',
        kopf(
          `Your thumb covered ${zahl} km`,
          `Dein Daumen lief ${zahl} km`,
          `That’s how far you scrolled if one swipe is 8 cm. About ${pr}% of the videos were gone within 3 seconds.`,
          `So weit hast du gescrollt, wenn ein Wisch 8 cm lang ist. Rund ${pr} % der Videos waren nach 3 Sekunden schon wieder weg.`,
        ),
        scene(
          'daumen',
          tr(`A tape measure showing ${zahl} km`, `Ein Maßband mit ${zahl} km`),
          rings(120, 160, 60, '#ff7a63') +
            ground(330, INK) +
            t +
            R(24, 130, 172, 178, SUN, 'rx="34"') +
            R(24, 270, 172, 38, '#e8ad22', 'rx="19"') +
            `<circle cx="110" cy="212" r="62" fill="${INK}"/><circle cx="110" cy="212" r="52" fill="#fff"/>` +
            F(110, 218, zahl, zahl.length > 4 ? 24 : 34, dunkel) +
            T(110, 240, 'km', 17, dunkel) +
            cat(262, 232, 1.4),
        ),
      );
    },

    woche() {
      if (!x.week) return '';
      const mx = Math.max(...x.week, 1),
        i = x.week.indexOf(mx),
        k = x.week.indexOf(Math.min(...x.week));
      return sec(
        'sky',
        kopf(
          `${tageLang[i]} is your TikTok day`,
          `${tageLang[i]} ist dein TikTok-Tag`,
          `You average ${N(mx)} videos then. ${tageLang[k]} is the shortest cat, with ${N(x.week[k])}.`,
          `Da schaust du im Schnitt ${N(mx)} Videos. Am kürzesten ist die Katze am ${tageLang[k]}: ${N(x.week[k])}.`,
        ),
        scene(
          'woche',
          tr('Seven cats, longer for busier weekdays: ', 'Sieben Katzen, je länger, desto mehr Videos: ') +
            x.week.map((n, d) => `${tageLang[d]} ${n}`).join(', '),
          cloud(10, 40, 0.8) +
            cloud(290, 20, 0.7) +
            ground(385, '#4f9a4d') +
            x.week
              .map((n, d) => {
                const px = 32 + d * 56,
                  H = 42 + (n / mx) * 250;
                return (
                  langkatze(px, 385, H, d == i ? RED : INK) +
                  T(px, 385 - H - 15, N(n), 14, mid) +
                  T(px, 407, tage[d], 15, weiss)
                );
              })
              .join(''),
        ),
      );
    },

    sitzung() {
      const b = x.binge;
      if (!b) return '';
      return sec(
        'ink',
        kopf(
          `${dauer(b.min)} without a break`,
          `${dauer(b.min)} ohne Pause`,
          `Your longest session was on ${day(b.d)}, from ${b.a} to ${b.b}. You got through ${N(b.n)} videos and never stopped for more than 5 minutes.`,
          `Deine längste Sitzung war am ${day(b.d)}, von ${b.a} bis ${b.b} Uhr. Dabei liefen ${N(b.n)} Videos, nie mit mehr als 5 Minuten Pause.`,
        ),
        scene(
          'sitzung',
          tr('A cat on a sofa, lit by a phone', 'Eine Katze auf dem Sofa im Licht des Handys'),
          sterne() +
            `<circle cx="200" cy="190" r="150" fill="#2c3a9b"/>` +
            ground(360, '#0d1136') +
            `<path d="M262 246 150 150V330z" fill="${SKY}" opacity=".16"/>` +
            R(40, 176, 320, 120, RED, 'rx="26"') +
            R(56, 246, 288, 74, '#e0594a', 'rx="12"') +
            R(199, 246, 3, 60, '#b62a1d') +
            R(18, 222, 56, 122, '#b62a1d', 'rx="22"') +
            R(326, 222, 56, 122, '#b62a1d', 'rx="22"') +
            R(44, 344, 16, 18, '#8a5a2b') +
            R(340, 344, 16, 18, '#8a5a2b') +
            cat(118, 250, 2.3) +
            `<g transform="rotate(-14 252 226)">${R(236, 196, 32, 56, '#fff', 'rx="5"')}${R(239, 201, 26, 44, SKY, 'rx="2"')}</g>` +
            `<g transform="translate(152 82)">${R(0, 0, 92, 42, 'none', 'rx="7" stroke="#fff" stroke-width="5"')}${R(97, 13, 7, 16, '#fff', 'rx="2"')}${R(7, 7, 13, 28, RED, 'rx="2"')}</g>`,
        ),
      );
    },

    pause() {
      const p = x.pause;
      if (!p) return '';
      const st = `${N(p.h)} ${tr('hours', 'Stunden')}`,
        netz = [1, 0.72, 0.46, 0.22]
          .map(
            (k) =>
              `<path d="M${-96 * k} 0Q${-70 * k} ${34 * k} ${-68 * k} ${68 * k}Q${-34 * k} ${70 * k} 0 ${96 * k}"/>`,
          )
          .join('');
      return sec(
        'sun',
        kopf(
          `Your phone had ${st} off`,
          `${st} hatte TikTok Ruhe`,
          `That was your longest break, from ${day(p.d)} at ${p.a} to ${day(p.e)} at ${p.b}.`,
          `Das war deine längste Pause: vom ${day(p.d)} um ${p.a} Uhr bis zum ${day(p.e)} um ${p.b} Uhr.`,
        ),
        scene(
          'pause',
          tr(
            'A phone covered in cobwebs next to a sleeping cat',
            'Ein Handy voller Spinnweben neben einer Katze',
          ),
          rings(300, 100, 40, '#ffb84d') +
            ground(385, '#8a5a2b') +
            R(-3000, 385, 7000, 9, '#a87339') +
            `<g transform="rotate(-6 150 240)">${R(70, 90, 160, 292, INK, 'rx="24"')}${R(80, 104, 140, 262, '#2c3a9b', 'rx="12"')}<g transform="translate(220 104)" fill="none" stroke="#fff" stroke-width="2" opacity=".9"><path d="M0 0L-104 0M0 0L-73 73M0 0L0 104M0 0L-96 40M0 0L-40 96"/>${netz}</g><path d="M110 104v120" stroke="#fff" stroke-width="1.8"/><circle cx="110" cy="236" r="13" fill="${RED}"/><path d="M99 230l-13-8M98 238H83M100 244l-12 9M121 230l13-8M122 238h15M120 244l12 9" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="238" r="2.2" fill="#fff"/><circle cx="114" cy="238" r="2.2" fill="#fff"/></g>` +
            cat(276, 386, 1.9) +
            F(318, 276, 'z', 20) +
            F(334, 254, 'z', 27) +
            F(354, 226, 'z', 35),
        ),
      );
    },

    festtage() {
      if (!x.fest) return '';
      const name = {
          xmas: tr('Christmas Eve', 'Heiligabend'),
          valentin: tr('Valentine’s Day', 'Valentinstag'),
          halloween: 'Halloween',
          neujahr: tr('New Year’s Day', 'Neujahr'),
          silvester: tr('New Year’s Eve', 'Silvester'),
          april: tr('April Fools’', '1. April'),
        },
        bild = {
          xmas: '<path d="M0-26 15-6H7l12 16H5v10H-5V10h-14L-7-6h-8z" fill="#4f9a4d"/>',
          valentin: herz(0, 0, 2, RED),
          halloween: `<ellipse rx="22" ry="18" cy="2" fill="#f08a24"/><path d="M-2-16h5v-8h-5z" fill="#4f9a4d"/><path d="M-11-4l4 6h-8zM11-4l4 6H7zM-11 8Q0 17 11 8L6 11 3 8 0 11-3 8-6 11z" fill="${INK}"/>`,
          neujahr: `<circle r="13" fill="${SUN}"/><path d="M0-25v7M0 18v7M-25 0h7M18 0h7M-18-18l5 5M13 13l5 5M-18 18l5-5M13-13l5-5" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>`,
          silvester: `<g stroke-width="4" stroke-linecap="round" fill="none"><path d="M0-8v-16M0 8v16M-8 0h-16M8 0h16" stroke="${RED}"/><path d="M-6-6-17-17M6 6l11 11M-6 6l-11 11M6-6l11-11" stroke="#2c3a9b"/></g>`,
          april: `<path d="M-20 12Q-22-18 0-20 22-18 20 12z" fill="#2c3a9b"/><circle cy="-22" r="6" fill="${SUN}"/>${R(-22, 9, 44, 9, RED, 'rx="3"')}`,
        };
      const L = x.fest.list,
        top = L.reduce((a, b) => (b[2] > a[2] ? b : a));
      return sec(
        'red',
        kopf(
          'Even on special days',
          'Auch an besonderen Tagen',
          `${name[top[0]]} was the busiest of these. A normal day for you has ${N(x.fest.avg)} videos.`,
          `Am meisten lief davon an: ${name[top[0]]}. An einem normalen Tag sind es bei dir ${N(x.fest.avg)} Videos.`,
        ),
        scene(
          'festtage',
          L.map((l) => `${name[l[0]]}: ${l[2]}`).join(', '),
          L.map(([k, i, n], j) => {
            const px = 14 + (j % 2) * 192,
              py = 24 + Math.floor(j / 2) * 194;
            return `<g transform="rotate(${[-3, 2, 2.5, -2][j]} ${px + 90} ${py + 85})">${R(px + 6, py + 8, 176, 172, '#8d1d14', 'rx="8"')}${R(px, py, 176, 172, '#fff', 'rx="8"')}${R(px, py, 176, 38, INK, 'rx="8"')}${R(px, py + 26, 176, 12, INK)}<circle cx="${px + 40}" cy="${py}" r="6" fill="#c9cfe8"/><circle cx="${px + 136}" cy="${py}" r="6" fill="#c9cfe8"/>${T(px + 88, py + 26, name[k], 16, weiss)}<g transform="translate(${px + 88} ${py + 74})">${bild[k]}</g>${F(px + 88, py + 134, N(n), 32, dunkel)}${T(px + 88, py + 155, n == 1 ? 'Video' : 'Videos', 13, dunkel)}</g>`;
          }).join(''),
          1,
        ),
      );
    },

    woerter() {
      const w = x.words;
      if (!w?.length) return '';
      const mx = w[0][1];
      const f = [SUN, RED, SKY, '#fff', PINK, '#2c3a9b'];
      return sec(
        'sun',
        kopf(
          'Your search words',
          'Deine Suchwörter',
          `“${esc(w[0][0])}” turned up in ${N(mx)} searches, more than any other word. Tap a brick to take it out.`,
          `„${esc(w[0][0])}“ steckt in ${N(mx)} Suchen, öfter als jedes andere Wort. Tipp einen Ziegel an, um ihn herauszunehmen.`,
        ),
        `<div class="s"><div class="mauer">${w
          .map(([t, n], i) => {
            const c = f[(i * 5 + 1) % 6];
            return `<button data-w="${i}" style="--g:${n};background-color:${c};color:${c == RED || c == '#2c3a9b' ? '#fff' : INK};font-size:${Math.round(15 + (n / mx) * 17)}px">${esc(t)}<small>${N(n)}</small></button>`;
          })
          .join('')}</div></div>`,
      );
    },

    nachtsuche() {
      const n = x.night;
      if (!n?.list.length) return '';
      return sec(
        'ink',
        kopf(
          'What kept you awake',
          'Was dich wach hielt',
          `${N(n.n)} different searches happened between midnight and 5 am. Tap × to hide one.`,
          `${N(n.n)} verschiedene Suchen kamen zwischen Mitternacht und 5 Uhr. Mit × blendest du eine aus.`,
        ),
        `<div class="s"><svg class="mond" viewBox="0 0 360 74" aria-hidden="true">${sterne(14)}<path d="M300 4a32 32 0 1 0 24 54 27 27 0 0 1-24-54z" fill="${SUN}"/></svg><ul class="nacht">${n.list
          .map(
            ([t, u, d], i) =>
              `<li><b class="f">${u}</b><span>${esc(t)}<small>${day(d)}</small></span><button data-n="${i}" aria-label="${tr('Hide this search', 'Diese Suche ausblenden')}">×</button></li>`,
          )
          .join('')}</ul></div>`,
      );
    },

    schatz() {
      const l = x.loot;
      if (!l) return '';
      const pr = l.again / l.n;
      let g = '';
      for (let i = 0; i < 26; i++)
        g += `<ellipse cx="${112 + ((i * 47) % 176)}" cy="${262 - ((i * 13) % 26)}" rx="17" ry="8" fill="${i % 3 ? SUN : '#e8ad22'}" stroke="#d99a12" stroke-width="1.5"/>`;
      return sec(
        'sky',
        kopf(
          `You saved ${pl(l.n, 'video')}`,
          `${pl(l.n, 'video')} gespeichert`,
          l.again
            ? `You went back to ${N(l.again)} of them. The other ${N(l.n - l.again)} are still waiting in the chest.`
            : 'You haven’t gone back to a single one. They’re still waiting in the chest.',
          l.again
            ? `${N(l.again)} davon hast du dir später noch einmal angesehen. Die anderen ${N(l.n - l.again)} liegen noch in der Truhe.`
            : 'Davon hast du dir kein einziges noch einmal angesehen. Sie liegen alle noch in der Truhe.',
        ),
        scene(
          'schatz',
          tr('A treasure chest on a beach', 'Eine Schatztruhe am Strand'),
          rings(70, 80, 30, SUN) +
            cloud(150, 30, 0.8) +
            R(-3000, 300, 7000, 40, '#2c3a9b') +
            `<path d="M-3000 345Q-100 345 60 326T380 330Q600 345 3400 345V3000H-3000z" fill="#f3d58a"/>` +
            `<path d="M352 340Q336 250 350 150" stroke="#8a5a2b" stroke-width="15" fill="none"/><path d="M350 150Q296 118 262 156 306 146 350 154 318 176 312 214 336 178 352 158 378 176 388 212 390 172 356 152 396 146 428 166 404 118 350 150z" fill="#4f9a4d"/>` +
            `<path d="M92 250V196Q92 150 140 150H260Q308 150 308 196V250z" fill="#6d441d"/><path d="M106 250V200Q106 164 142 164H258Q294 164 294 200V250z" fill="#3d2410"/>` +
            g +
            R(92, 262, 216, 104, '#a86a30', 'rx="6"') +
            R(92, 262, 216, 14, SUN) +
            [108, 276].map((px) => R(px, 262, 16, 104, SUN)).join('') +
            R(180, 268, 40, 46, '#e8ad22', 'rx="6"') +
            `<circle cx="200" cy="286" r="7" fill="${INK}"/>${R(197, 288, 6, 15, INK)}` +
            (pr < 0.25
              ? `<g fill="none" stroke="#fff" stroke-width="1.8" opacity=".9"><path d="M92 262l52 0M92 262l36 36M92 262v52M130 262q-8 10-9 22-14 2-29 14M112 262q-4 8-6 12-6 2-14 6"/></g>`
              : '') +
            cat(20, 386, 1.5),
        ),
      );
    },

    treue() {
      const f = x.follow;
      if (!f) return '';
      const d = new Date(f.t),
        j = S.year - d.getFullYear(),
        dt = d.toLocaleDateString(lang == 'de' ? 'de-DE' : 'en-GB', { month: 'long', year: 'numeric' });
      return sec(
        'sun',
        kopf(
          `${at(f.h)} was first`,
          `${at(f.h)} war zuerst da`,
          `You’ve followed them since ${dt}, longer than anyone else on your list of ${N(f.n)}. New this year: ${N(f.neu)}.`,
          `Seit ${dt} folgst du diesem Account, länger als allen anderen auf deiner Liste mit ${N(f.n)}. Neu in diesem Jahr: ${N(f.neu)}.`,
        ) +
          `<p><button class="lite" data-hide aria-pressed="${h.hide}">${h.hide ? tr('Show names', 'Namen zeigen') : tr('Hide names', 'Namen ausblenden')}</button></p>`,
        scene(
          'treue',
          tr('An old tree with a heart carved into it', 'Ein alter Baum mit einem eingeritzten Herz'),
          rings(330, 60, 28, '#ffb84d') +
            ground(388, '#4f9a4d') +
            `<path d="M150 390Q172 330 166 230H234Q228 330 252 390z" fill="#8a5a2b"/><path d="M206 390Q214 320 212 230h22q-6 100 18 160z" fill="#6d441d"/>` +
            [
              [200, 92, 84],
              [118, 150, 62],
              [282, 150, 62],
              [200, 176, 76],
            ]
              .map(
                ([a, b, r], i) =>
                  `<circle cx="${a}" cy="${b}" r="${r}" fill="${i % 2 ? '#3f7f3e' : '#4f9a4d'}"/>`,
              )
              .join('') +
            [
              [150, 110],
              [230, 70],
              [270, 160],
              [120, 170],
              [196, 140],
              [250, 200],
              [170, 200],
            ]
              .slice(0, Math.max(1, Math.min(7, j + 1)))
              .map(
                ([a, b]) =>
                  `<circle cx="${a}" cy="${b}" r="10" fill="${RED}"/><path d="M${a} ${b - 9}q2-8 8-9" stroke="${INK}" stroke-width="2.5" fill="none"/>`,
              )
              .join('') +
            herz(200, 318, 2.7, '#f3d58a') +
            T(200, 321, String(d.getFullYear()), 14, dunkel) +
            cat(276, 390, 1.5),
        ),
      );
    },

    vorjahr() {
      const p = x.prev;
      if (!p) return '';
      const mx = Math.max(p.alt, p.neu),
        pr = Math.round((p.neu / p.alt - 1) * 100),
        dt = ([m, d]) =>
          new Date(2000, m, d).toLocaleDateString(lang == 'de' ? 'de-DE' : 'en-GB', {
            day: 'numeric',
            month: 'long',
          });
      const turm = (px, n, c, l) => {
        const r = Math.max(1, Math.round((n / mx) * 17));
        let b = '';
        for (let i = 0; i < r; i++)
          for (let k = 0; k < 3; k++)
            b += brick(px + k * 38 + (i % 2 ? 7 : 0), 385 - (i + 1) * 16, 36, 14.5, c);
        return b + F(px + 60, 385 - r * 16 - 14, N(n), 23, mid) + F(px + 60, 410, l, 17, weiss);
      };
      const wort =
        pr > 3
          ? tr(`${pr}% more than last year`, `${pr} % mehr als im Vorjahr`)
          : pr < -3
            ? tr(`${-pr}% less than last year`, `${-pr} % weniger als im Vorjahr`)
            : tr('About the same as last year', 'Fast genau wie im Vorjahr');
      return sec(
        'sky',
        `<h2>${wort}</h2><p>${tr(
          `This compares the videos from ${dt(p.von)} to ${dt(p.bis)}, because your file covers those days in both years.`,
          `Verglichen sind die Videos vom ${dt(p.von)} bis zum ${dt(p.bis)}, denn diese Tage stecken aus beiden Jahren in deiner Datei.`,
        )}</p>`,
        scene(
          'vorjahr',
          `${S.year - 1}: ${p.alt}, ${S.year}: ${p.neu}`,
          rings(200, 90, 28, SUN) +
            cloud(140, 160, 0.8) +
            ground(385, INK) +
            turm(34, p.alt, '#fbb5a6', S.year - 1) +
            turm(240, p.neu, RED, S.year),
        ),
      );
    },

    zuschauen() {
      const l = x.live;
      if (!l) return '';
      return sec(
        'red',
        kopf(
          `You dropped in on ${N(l.n)} LIVEs`,
          `Du warst bei ${N(l.n)} LIVEs dabei`,
          `Your file lists them from ${day(l.since)}. Most of them were in the hour from ${l.h}:00.`,
          `So viele stehen seit dem ${day(l.since)} in deiner Datei. Die meisten liefen zwischen ${l.h} und ${l.h + 1} Uhr.`,
        ),
        scene(
          'zuschauen',
          tr('A cat watching a LIVE on television', 'Eine Katze schaut ein LIVE im Fernsehen'),
          rings(200, 170, 85, '#e5594a') +
            ground(375, INK) +
            `<path d="M150 72 186 112M262 64 214 112" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="72" r="8" fill="${SUN}"/><circle cx="262" cy="64" r="8" fill="${SUN}"/>` +
            R(52, 106, 296, 210, SUN, 'rx="26"') +
            R(52, 286, 296, 30, '#e8ad22', 'rx="15"') +
            R(72, 126, 212, 168, INK, 'rx="18"') +
            `<circle cx="316" cy="160" r="13" fill="${INK}"/><circle cx="316" cy="200" r="13" fill="${INK}"/>${[0, 1, 2].map((i) => R(302, 232 + i * 13, 28, 5, '#d99a12')).join('')}` +
            `<path d="M130 294q0-52 48-52t48 52z" fill="${PINK}"/><circle cx="178" cy="208" r="30" fill="${PINK}"/>` +
            R(86, 140, 66, 29, RED, 'rx="6"') +
            T(119, 161, 'LIVE', 18, weiss) +
            R(96, 316, 20, 60, '#8a5a2b') +
            R(284, 316, 20, 60, '#8a5a2b') +
            cat(172, 398, 1.7).replace(INK, '#0a0d2b'),
        ),
      );
    },

    // ---- Für Streamer ----
    sendung() {
      const s = x.stream;
      if (!s) return '';
      return sec(
        'ink',
        kopf(
          s.min
            ? `You were live for ${dauer(s.min)}`
            : `You went live ${s.n == 1 ? 'once' : N(s.n) + ' times'}`,
          s.min ? `${dauer(s.min)} auf Sendung` : `Du warst ${N(s.n)}-mal live`,
          `${s.n == 1 ? 'That was one stream' : `That’s ${N(s.n)} streams`} in ${S.year}.${s.lang.min ? ` The longest ran for ${dauer(s.lang.min)} on ${day(s.lang.d)}.` : ''}`,
          `${s.n == 1 ? 'Das war ein Stream' : `Das waren ${N(s.n)} Streams`} im Jahr ${S.year}.${s.lang.min ? ` Der längste lief am ${day(s.lang.d)}: ${dauer(s.lang.min)}.` : ''}`,
        ),
        scene(
          'sendung',
          tr('A cat with headphones at a microphone', 'Eine Katze mit Kopfhörern am Mikrofon'),
          `<g>${R(108, 14, 184, 66, '#5a0f08', 'rx="12"')}${R(114, 20, 172, 54, RED, 'rx="9"')}${F(200, 59, 'ON AIR', 31, weiss)}</g>` +
            [0, 1, 2]
              .map(
                (i) =>
                  `<path d="M${84 - i * 20} ${28 - i * 6}q-14 ${20 + i * 6} 0 ${40 + i * 12}M${316 + i * 20} ${28 - i * 6}q14 ${20 + i * 6} 0 ${40 + i * 12}" stroke="${RED}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${1 - i * 0.28}"/>`,
              )
              .join('') +
            `<circle cx="200" cy="230" r="122" fill="#2c3a9b"/>` +
            cat(118, 360, 5).replaceAll(INK, '#0a0d2b') +
            `<path d="M136 176Q138 122 190 122T246 176" fill="none" stroke="${PINK}" stroke-width="12"/>${R(122, 168, 26, 48, PINK, 'rx="12"')}${R(234, 168, 26, 48, PINK, 'rx="12"')}` +
            ground(350, '#8a5a2b') +
            R(-3000, 350, 7000, 9, '#a87339') +
            `<path d="M318 352V262L282 236" stroke="#c9cfe8" stroke-width="8" fill="none" stroke-linejoin="round"/><g transform="rotate(-32 270 226)">${R(248, 192, 38, 62, '#c9cfe8', 'rx="19"')}${[0, 1, 2, 3].map((i) => R(252, 204 + i * 11, 30, 3.5, INK)).join('')}</g>${R(296, 346, 46, 9, '#c9cfe8', 'rx="4"')}`,
        ),
      );
    },

    publikum() {
      const s = x.stream;
      if (!s?.top.view) return '';
      const t = s.top,
        k = Math.max(3, Math.min(34, Math.round(5 + Math.log10(t.view) * 7)));
      let b = '';
      for (let r = 0, i = 0; r < 4; r++)
        for (let c = 0; c < 9 && i < k; c++, i++)
          b += cat(-14 + c * 48 + (r % 2 ? 22 : 0), 330 + r * 28, 1.25).replaceAll(
            INK,
            ['#3a1510', '#5a1a12', INK, '#0a0d2b'][r],
          );
      return sec(
        'red',
        kopf(
          'Your biggest stream',
          'Dein größter Stream',
          `${N(t.view)} views on ${day(t.d)}.${t.title ? ` It was called “${esc(t.title)}”.` : ''}${s.n > 1 ? ` All your streams together reached ${N(s.view)}.` : ''}`,
          `${N(t.view)} Aufrufe am ${day(t.d)}.${t.title ? ` Er hieß „${esc(t.title)}“.` : ''}${s.n > 1 ? ` Alle Streams zusammen kamen auf ${N(s.view)}.` : ''}`,
        ),
        scene(
          'publikum',
          tr('A crowd of cats in front of a stage', 'Viele Katzen vor einer Bühne'),
          `<path d="M60-20 140 262H20zM340-20 380 262H260z" fill="#fff" opacity=".18"/><path d="M200-30 290 262H110z" fill="${SUN}" opacity=".45"/>` +
            R(-3000, 262, 7000, 40, '#8a5a2b') +
            R(-3000, 262, 7000, 8, '#a87339') +
            `<path d="M-60-20H96Q84 130 20 262H-60z" fill="#8d1d14"/><path d="M460-20H304q12 150 76 282h80z" fill="#8d1d14"/>` +
            cat(160, 264, 2.4) +
            `<path d="M246 264v-70" stroke="#c9cfe8" stroke-width="5"/><circle cx="246" cy="188" r="11" fill="#c9cfe8"/>` +
            R(-3000, 302, 7000, 3000, '#a82217') +
            b,
        ),
      );
    },

    herzen() {
      const s = x.stream;
      if (!s?.like) return '';
      let b = '';
      for (let i = 0; i < 30; i++)
        b += herz(
          24 + ((i * 0.618) % 1) * 352,
          12 + i * 7.6,
          0.9 + ((i * 7) % 5) * 0.32,
          [RED, '#ff94a6', '#fff', '#a8326a'][i % 4],
        );
      return sec(
        'pink',
        kopf(
          `${N(s.like)} hearts for you`,
          `${N(s.like)} Herzen für dich`,
          `That’s how many likes your LIVEs got.${s.gifter ? ` Gifts came from ${N(s.gifter)} viewers, added up across your streams.` : ''}`,
          `So viele Likes haben deine LIVEs bekommen.${s.gifter ? ` Geschenke kamen von ${N(s.gifter)} Leuten, alle Streams zusammengezählt.` : ''}`,
        ),
        scene(
          'herzen',
          tr('Hearts flying out of a phone', 'Herzen fliegen aus einem Handy'),
          ground(392, INK) +
            b +
            `<g transform="rotate(5 200 320)">${R(138, 236, 124, 210, INK, 'rx="20"')}${R(147, 248, 106, 190, SKY, 'rx="11"')}${R(156, 258, 46, 22, RED, 'rx="5"')}${T(179, 274, 'LIVE', 13, weiss)}</g>` +
            cat(176, 386, 1.8) +
            ground(392, INK),
        ),
      );
    },

    sendeplan() {
      const s = x.stream;
      if (!s || s.n < 4) return '';
      const zeit = tr('Night Morning Afternoon Evening', 'Nacht Vormittag Nachmittag Abend').split(' '),
        mx = Math.max(...s.plan.flat());
      let best = [0, 0];
      s.plan.forEach((r, i) => r.forEach((n, j) => n > s.plan[best[0]][best[1]] && (best = [i, j])));
      const f = ['#fff3c2', '#fbb5a6', '#ee7f6b', RED, '#8d1d14'];
      let b = '';
      zeit.forEach((z, j) => {
        b += T(98 + j * 80, 44, z, 14, mid);
      });
      s.plan.forEach((r, i) => {
        b += T(16, 82 + i * 46, tage[i], 17);
        r.forEach((n, j) => {
          const c = f[n ? Math.max(1, Math.ceil((n / mx) * 4)) : 0];
          b +=
            brick(60 + j * 80, 56 + i * 46, 76, 40, c) +
            (n ? F(98 + j * 80, 83 + i * 46, N(n), 18, c == RED || c == '#8d1d14' ? weiss : dunkel) : '');
        });
      });
      const de = ['nachts', 'vormittags', 'nachmittags', 'abends'][best[1]];
      return sec(
        'sun',
        kopf(
          'Your streaming schedule',
          'Dein Sendeplan',
          `You went live most often on ${tageLang[best[0]]}, ${['at night', 'in the morning', 'in the afternoon', 'in the evening'][best[1]]}. The number is how many streams started then.`,
          `Am häufigsten warst du ${tageLang[best[0]].toLowerCase()}s ${de} live. Die Zahl zeigt, wie viele Streams dann angefangen haben.`,
        ),
        scene(
          'sendeplan',
          tr('Streams by weekday and time of day', 'Streams nach Wochentag und Tageszeit'),
          b,
          1,
        ),
      );
    },

    posts() {
      const p = x.posts;
      if (!p) return '';
      return sec(
        'sky',
        kopf(
          `You posted ${pl(p.n, 'video')}`,
          `Du hast ${pl(p.n, 'video')} gepostet`,
          `${p.like ? `They got ${N(p.like)} likes. Your most liked one is from ${day(p.top.d)}, with ${N(p.top.like)}. ` : ''}${p.top.id ? link(p.top.id) : ''}`,
          `${p.like ? `Dafür gab es ${N(p.like)} Likes. Am beliebtesten war das vom ${day(p.top.d)} mit ${N(p.top.like)}. ` : ''}${p.top.id ? link(p.top.id) : ''}`,
        ),
        scene(
          'posts',
          tr('A clapperboard and a cat', 'Eine Filmklappe und eine Katze'),
          cloud(10, 30, 0.8) +
            rings(330, 70, 30, SUN) +
            ground(385, '#4f9a4d') +
            `<g transform="rotate(-9 60 190)">${R(56, 136, 250, 42, INK, 'rx="5"')}${[0, 1, 2, 3].map((i) => `<path d="M${76 + i * 60} 136h28l-18 42h-28z" fill="#fff"/>`).join('')}</g>` +
            R(56, 186, 250, 196, INK, 'rx="8"') +
            [0, 1, 2, 3].map((i) => `<path d="M${66 + i * 60} 186h28l18 34h-28z" fill="#fff"/>`).join('') +
            `<circle cx="70" cy="182" r="9" fill="${RED}"/>` +
            F(181, 300, N(p.n), 60, `${mid} style="fill:${SUN}"`) +
            T(181, 334, S.year, 20, weiss) +
            cat(312, 386, 1.8),
        ),
      );
    },

    // ---- Für alle, die selbst posten ----
    treppchen() {
      const p = x.posts;
      if (!p || p.best.length < 3 || !p.best[2].like) return '';
      const [a, b, c] = p.best,
        stufe = (px, H, e, nr, f) => {
          let s = '';
          for (let i = 0; i < H / 20; i++)
            for (let j = 0; j < 3; j++)
              s += brick(px + j * 39 + (i % 2 ? 5 : 0), 385 - (i + 1) * 20, 37, 18, f);
          return (
            s +
            `<circle cx="${px + 60}" cy="${385 - H / 2}" r="21" fill="#fff"/>` +
            F(px + 60, 385 - H / 2 + 9, nr, 25, dunkel) +
            cat(px + 32, 386 - H, 1.35) +
            F(px + 60, 386 - H - 72, N(e.like), 21, mid) +
            T(px + 60, 408, day(e.d), 13, weiss)
          );
        },
        url = (e, t) =>
          e.id
            ? `<a href="https://www.tiktokv.com/share/video/${esc(e.id)}/" target="_blank" rel="noopener">${t}</a>`
            : t;
      return sec(
        'red',
        kopf(
          'Your three biggest hits',
          'Deine drei größten Hits',
          `These got the most likes. Watch ${url(a, 'number 1')}, ${url(b, 'number 2')} or ${url(c, 'number 3')}.`,
          `Diese Videos bekamen die meisten Likes. Ansehen: ${url(a, 'Platz 1')}, ${url(b, 'Platz 2')}, ${url(c, 'Platz 3')}.`,
        ),
        scene(
          'treppchen',
          tr('Three cats on a podium: ', 'Drei Katzen auf einem Treppchen: ') +
            p.best.map((e) => e.like).join(', '),
          rings(200, 90, 62, '#ff7a63') +
            ground(385, INK) +
            stufe(8, 120, b, 2, SKY) +
            stufe(270, 80, c, 3, PINK) +
            stufe(139, 200, a, 1, SUN),
        ),
      );
    },

    uploads() {
      const p = x.posts;
      if (!p || p.n < 5) return '';
      const mx = Math.max(...p.monate),
        mon = p.monate.map((_, i) =>
          new Date(2000, i, 1)
            .toLocaleDateString(lang == 'de' ? 'de-DE' : 'en-GB', { month: 'short' })
            .replace('.', ''),
        );
      let b = '';
      for (let z = 0; z < 3; z++) {
        const y = 40 + z * 122;
        b += R(-3000, y, 7000, 108, INK);
        for (let i = -4; i < 24; i++)
          b +=
            R(i * 24 + 5, y + 6, 13, 10, '#fff', 'rx="2"') + R(i * 24 + 5, y + 92, 13, 10, '#fff', 'rx="2"');
        for (let c = 0; c < 4; c++) {
          const m = z * 4 + c,
            n = p.monate[m],
            f = n == mx ? RED : n ? SUN : '#3a4180';
          b +=
            R(8 + c * 98, y + 22, 90, 64, f, 'rx="5"') +
            F(53 + c * 98, y + 58, N(n), 27, n == mx || !n ? weiss : dunkel) +
            T(53 + c * 98, y + 77, mon[m], 13, n == mx || !n ? weiss : dunkel);
        }
      }
      return sec(
        'pink',
        kopf(
          `${tageLang[p.tag]} is upload day`,
          `${tageLang[p.tag]} ist Upload-Tag`,
          `That’s when you post most often, and usually in the hour from ${p.stunde}:00. The film shows your videos per month.`,
          `Da postest du am häufigsten, meistens zwischen ${p.stunde} und ${p.stunde + 1} Uhr. Der Film zeigt deine Videos pro Monat.`,
        ),
        scene(
          'uploads',
          tr('A film strip with videos per month: ', 'Ein Filmstreifen mit Videos pro Monat: ') +
            p.monate.map((n, i) => `${mon[i]} ${n}`).join(', '),
          b,
          1,
        ),
      );
    },

    verlauf() {
      const p = x.posts;
      if (!p || p.reihe.length < 5 || !p.top.like) return '';
      const L = p.reihe,
        mx = Math.max(...L.map((e) => e[1]), 1),
        w = 384 / L.length,
        i0 = L.findIndex((e) => e[1] == mx),
        av = Math.round(p.like / p.n),
        y0 = 385 - (av / mx) * 280;
      let b = '';
      L.forEach(([, n], i) => {
        const H = Math.max(6, (n / mx) * 280),
          k = Math.max(1, Math.round(H / 13));
        for (let j = 0; j < k; j++)
          b += brick(
            8 + i * w,
            385 - ((j + 1) * H) / k,
            w - 2.5,
            H / k - 1.5,
            i == i0 ? SUN : n > av ? '#ff8a78' : SKY,
          );
      });
      const cx = Math.min(330, Math.max(4, 8 + i0 * w + w / 2 - 22));
      return sec(
        'ink',
        kopf(
          `${N(av)} likes per video`,
          `${N(av)} Likes pro Video`,
          `That’s your average. Each tower is one of your ${p.n > L.length ? `latest ${L.length} ` : ''}videos, and the line marks the average.`,
          `Das ist dein Durchschnitt. Jeder Turm ist eines deiner ${p.n > L.length ? `letzten ${L.length} ` : ''}Videos, die Linie zeigt den Schnitt.`,
        ),
        scene(
          'verlauf',
          tr('Likes per video: ', 'Likes pro Video: ') + L.map((e) => e[1]).join(', '),
          sterne() +
            ground(385, '#0d1136') +
            b +
            `<path d="M-3000 ${y0.toFixed(1)}H3400" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6"/>` +
            `<circle cx="${cx + 22}" cy="72" r="34" fill="#2c3a9b"/>` +
            cat(cx, 106, 1.1) +
            T(12, 408, day(L[0][0]), 14, 'style="fill:#fff"') +
            T(388, 408, day(L[L.length - 1][0]), 14, 'text-anchor="end" style="fill:#fff"'),
        ),
      );
    },

    fans() {
      const f = x.fans;
      if (!f) return '';
      const k = f.n < 50 ? 9 : f.n < 1000 ? 18 : 27;
      let b = '';
      for (let r = 0, i = 0; r < 3; r++)
        for (let c = 0; c < 9 && i < k; c++, i++)
          b += cat(-12 + c * 48 + (r % 2 ? 22 : 0), 322 + r * 34, 1.3).replaceAll(
            INK,
            ['#4a56b8', '#2c3a9b', INK][r],
          );
      return sec(
        'sky',
        kopf(
          `${N(f.n)} new followers`,
          `${N(f.n)} neue Follower`,
          `Most of them arrived on ${day(f.top[0])}: ${N(f.top[1])} in one day. Your list now has ${N(f.all)}.`,
          `Die meisten kamen am ${day(f.top[0])}: ${N(f.top[1])} an einem Tag. Auf deiner Liste stehen jetzt ${N(f.all)}.`,
        ),
        scene(
          'fans',
          tr('Cats gathering under a sign', 'Katzen versammeln sich unter einem Schild'),
          rings(330, 50, 28, SUN) +
            cloud(10, 30, 0.8) +
            ground(290, '#4f9a4d') +
            R(92, 150, 12, 150, '#8a5a2b') +
            R(296, 150, 12, 150, '#8a5a2b') +
            R(56, 96, 288, 104, '#6d441d', 'rx="10"') +
            R(64, 104, 272, 88, '#a86a30', 'rx="6"') +
            F(200, 166, '+' + N(f.n), 46, weiss) +
            b,
        ),
      );
    },
  };
}
