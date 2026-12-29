// Alle Karten des Rückblicks. Jede Funktion gibt eine fertige Karte zurück
// oder '' wenn die Daten dafür fehlen.
function igKarten(h) {
  const {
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
    farben,
  } = h;
  const { INK, RED, SKY, PINK, SUN } = farben,
    LILA = '#5a2a7a',
    GRUEN = '#5b8f5a',
    BEERE = '#86163a';
  const x = S,
    mid = 'text-anchor="middle"',
    weiss = `${mid} style="fill:#fff"`,
    dunkel = `${mid} style="fill:${INK}"`,
    L = lang == 'de' ? 'de-DE' : 'en-GB';
  const F = (px, py, s, z, o = '') => `<text x="${px}" y="${py}" class="f" font-size="${z}" ${o}>${s}</text>`;
  const kopf = (en, de, pen, pde) => `<h2>${tr(en, de)}</h2><p>${tr(pen, pde)}</p>`;
  const nm = (n) => (hide ? PUNKTE : esc(n));
  const kurz = (n, k = 14) =>
    hide ? PUNKTE : esc([...n].length > k ? [...n].slice(0, k - 1).join('') + '…' : n);
  const tage = tr('Mon Tue Wed Thu Fri Sat Sun', 'Mo Di Mi Do Fr Sa So').split(' ');
  const tageLang = Array.from({ length: 7 }, (_, i) =>
    new Date(2001, 0, 1 + i).toLocaleDateString(L, { weekday: 'long' }),
  );
  const sterne = (n = 26) =>
    Array.from(
      { length: n },
      (_, i) =>
        `<circle cx="${((i * 151) % 760) - 180}" cy="${((i * 67) % 230) - 30}" r="${i % 3 ? 1.6 : 2.7}" fill="#fff" opacity=".7"/>`,
    ).join('');
  const herz = (px, py, k, c) =>
    `<path transform="translate(${(+px).toFixed(1)} ${(+py).toFixed(1)})scale(${k})" d="M0 9C-14-1-9-12-3-10-1-9.5 0-7 0-7s1-2.5 3-3C9-12 14-1 0 9z" fill="${c}"/>`;
  const farbKatze = (px, py, k, c) => cat(px, py, k).replaceAll(INK, c);
  const langkatze = (px, base, H, c) => {
    const t = base - H;
    return `<path d="M${px + 14} ${base - 5}q16 0 12-20" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M${px - 16} ${base}V${t + 16}L${px - 17} ${t - 8}l9 7h16l9-7L${px + 16} ${t + 16}V${base}z" fill="${c}"/><circle cx="${px - 7}" cy="${t + 13}" r="2.8" fill="${SUN}"/><circle cx="${px + 7}" cy="${t + 13}" r="2.8" fill="${SUN}"/><path d="M${px - 3} ${t + 20}h6l-3 3z" fill="${PINK}"/>`;
  };

  return {
    herzen() {
      const l = x.likes;
      if (!l.n) return '';
      // Ein großes Herz aus kleinen Herzen
      const M = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
      let b = '';
      M.forEach((z, r) =>
        [...z].forEach((p, c) => {
          if (p == '#')
            for (let k = 0; k < 4; k++)
              b += herz(
                38 + c * 48 + (k % 2) * 24,
                68 + r * 48 + (k > 1 ? 24 : 0),
                1.02,
                [RED, '#ff6f8b', '#a81d49', RED][(k + c + r) % 4],
              );
        }),
      );
      return sec(
        'pink',
        kopf(
          `You gave away ${N(l.n)} hearts`,
          `Du hast ${N(l.n)} Herzen verteilt`,
          `${N(l.post)} for posts and reels, ${N(l.comment)} for comments and ${N(l.story)} for stories.`,
          `${N(l.post)} für Beiträge und Reels, ${N(l.comment)} für Kommentare und ${N(l.story)} für Storys.`,
        ),
        scene(
          'herzen',
          tr('A big heart made of small ones', 'Ein großes Herz aus vielen kleinen'),
          rings(194, 190, 90, '#fff') + ground(392, INK) + b + cat(310, 392, 1.5),
        ),
      );
    },

    podest() {
      const f = x.fav;
      if (!f) return '';
      const [a, b, c] = f.top;
      const stufe = (px, H, e, nr, col) => {
        let s = '';
        for (let i = 0; i < H / 40; i++)
          for (let j = 0; j < 3; j++) s += foto(px + j * 40, 385 - (i + 1) * 40, 39, 39, col);
        return (
          s +
          `<circle cx="${px + 60}" cy="${385 - H / 2}" r="21" fill="${INK}"/>` +
          F(px + 60, 385 - H / 2 + 9, nr, 25, weiss) +
          cat(px + 32, 386 - H, 1.35) +
          F(px + 60, 386 - H - 72, N(e[1]), 21, mid) +
          T(px + 60, 408, kurz(e[0], 15), 13, weiss)
        );
      };
      return sec(
        'red',
        kopf(
          `${at(a[0])} got the most love`,
          `${at(a[0])} bekam am meisten Liebe`,
          `${N(a[1])} of your likes went there. In total you liked posts from ${N(f.n)} accounts.`,
          `${N(a[1])} deiner Likes gingen dorthin. Insgesamt hast du Beiträge von ${N(f.n)} Accounts gelikt.`,
        ),
        scene(
          'podest',
          tr('Three cats on a podium of photos', 'Drei Katzen auf einem Treppchen aus Fotos'),
          rings(200, 100, 62, '#f0627f') +
            ground(385, INK) +
            stufe(8, 120, b, 2, SKY) +
            stufe(272, 80, c, 3, PINK) +
            stufe(140, 200, a, 1, SUN),
        ),
      );
    },

    rausch() {
      const r = x.rausch;
      if (!r || r.n < 8) return '';
      const a = Math.min(1, r.n / 150) * Math.PI - Math.PI / 2,
        bogen = (v, w, c) => {
          const p = (t) =>
            `${(200 - 150 * Math.cos(t * Math.PI)).toFixed(1)} ${(280 - 150 * Math.sin(t * Math.PI)).toFixed(1)}`;
          return `<path d="M${p(v)}A150 150 0 0 1 ${p(w)}" fill="none" stroke="${c}" stroke-width="44"/>`;
        };
      return sec(
        'sun',
        kopf(
          `${N(r.n)} likes in 10 minutes`,
          `${N(r.n)} Likes in 10 Minuten`,
          `That’s your record, set on ${day(r.d)} from ${r.t}. ${r.n > 40 ? 'Did you even look at the pictures?' : 'Your thumb was warmed up.'}`,
          `Das ist dein Rekord, aufgestellt am ${day(r.d)} ab ${r.t} Uhr. ${r.n > 40 ? 'Hast du die Bilder überhaupt angeschaut?' : 'Da war dein Daumen warm.'}`,
        ),
        scene(
          'rausch',
          tr(`A speedometer at ${r.n} likes`, `Ein Tacho bei ${r.n} Likes`),
          ground(372, INK) +
            `<path d="M14 372V280a186 186 0 0 1 372 0v92z" fill="${INK}"/><path d="M28 372V280a172 172 0 0 1 344 0v92z" fill="#fff"/>` +
            bogen(0, 0.34, SKY) +
            bogen(0.34, 0.68, SUN) +
            bogen(0.68, 1, RED) +
            [0, 50, 100, 150]
              .map((n, i) => {
                const t = (i / 3) * Math.PI;
                return T(
                  (200 - 108 * Math.cos(t)).toFixed(0),
                  (284 - 104 * Math.sin(t)).toFixed(0),
                  n + (n == 150 ? '+' : ''),
                  15,
                  dunkel,
                );
              })
              .join('') +
            `<g transform="rotate(${((a * 180) / Math.PI).toFixed(1)} 200 280)"><path d="M191 280 200 142l9 138z" fill="${INK}"/></g><circle cx="200" cy="280" r="20" fill="${INK}"/>${herz(200, 281, 1, RED)}` +
            F(200, 346, N(r.n), 38, dunkel) +
            cat(178, 96, 1.3),
        ),
      );
    },

    uhr() {
      const mx = Math.max(...x.hours),
        pk = x.hours.indexOf(mx);
      if (!mx) return '';
      const p = (r, a) => `${(200 + r * Math.sin(a)).toFixed(1)} ${(205 - r * Math.cos(a)).toFixed(1)}`;
      let b = `<circle cx="200" cy="205" r="166" fill="${LILA}"/>`;
      x.hours.forEach((n, i) => {
        const a = (i - 0.5) * (Math.PI / 12) + 0.03,
          e = (i + 0.5) * (Math.PI / 12) - 0.03,
          r = 66 + (n / mx) * 94;
        b += `<path d="M${p(62, a)}L${p(r, a)}A${r} ${r} 0 0 1 ${p(r, e)}L${p(62, e)}A62 62 0 0 0 ${p(62, a)}Z" fill="${i == pk ? SUN : i < 5 || i > 21 ? '#a98ad0' : i < 11 ? SKY : i < 18 ? PINK : '#ff7f95'}"/>`;
      });
      const wann =
        pk >= 5 && pk < 11
          ? tr('Good morning, Instagram', 'Guten Morgen, Instagram')
          : pk < 14 && pk >= 11
            ? tr('Lunch with Instagram', 'Mittagspause mit Instagram')
            : pk < 18 && pk >= 14
              ? tr('Your Instagram afternoons', 'Deine Instagram-Nachmittage')
              : pk < 23 && pk >= 18
                ? tr('Your evenings on Instagram', 'Abends wird’s bunt')
                : tr('A creature of the night', 'Du bist nachtaktiv');
      return sec(
        'ink',
        `<h2>${wann}</h2><p>${tr(`Most of what you did happened between ${pk}:00 and ${(pk + 1) % 24}:00: ${N(mx)} likes, messages and more.`, `Zwischen ${pk} und ${pk + 1} Uhr war bei dir am meisten los: ${N(mx)} Likes, Nachrichten und mehr.`)}</p>`,
        scene(
          'uhr',
          tr(`Activity by hour, peaking at ${pk}:00`, `Aktivität pro Stunde, am meisten um ${pk} Uhr`),
          sterne() +
            b +
            `<circle cx="200" cy="205" r="56" fill="#fff"/>` +
            F(200, 214, String(pk).padStart(2, '0') + ':00', 23, dunkel) +
            [
              [0, 200, 32],
              [6, 384, 211],
              [12, 200, 391],
              [18, 16, 211],
            ]
              .map(([t, a, c]) => T(a, c, String(t).padStart(2, '0'), 17, mid))
              .join(''),
          1,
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
          `${tageLang[i]} is your day`,
          `${tageLang[i]} ist dein Tag`,
          `You do about ${N(mx)} things on Instagram then. ${tageLang[k]} is the shortest cat, with ${N(x.week[k])}.`,
          `Da bist du im Schnitt ${N(mx)}-mal aktiv. Am kürzesten ist die Katze am ${tageLang[k]}: ${N(x.week[k])}.`,
        ),
        scene(
          'woche',
          x.week.map((n, d) => `${tageLang[d]} ${n}`).join(', '),
          rings(330, 40, 24, SUN) +
            cloud(10, 30, 0.8) +
            ground(385, GRUEN) +
            x.week
              .map((n, d) => {
                const px = 32 + d * 56,
                  H = 42 + (n / mx) * 235;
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

    tag() {
      const [d, n] = x.max;
      if (!n) return '';
      const c = Math.max(5, Math.min(16, Math.ceil(Math.sqrt(n * 1.15)))),
        g = 300 / c,
        k = Math.min(n, c * Math.floor(300 / g));
      let b = '';
      for (let i = 0; i < k; i++) {
        const px = 20 + (i % c) * g,
          py = 385 - (Math.floor(i / c) + 1) * g;
        b += foto(
          px,
          py,
          g - 1,
          g - 1,
          [PINK, SKY, SUN, '#ff7f95'][(i * 7 + Math.floor(i / c)) % 4],
          `transform="rotate(${((i * 53) % 9) - 4} ${px + g / 2} ${py + g / 2})"`,
        );
      }
      return sec(
        'red',
        kopf(
          `${day(d)} was a big one`,
          `Am ${day(d)} war viel los`,
          `You did ${N(n)} things that day${n > k ? '' : ', one photo for each'}. On an average day it’s ${N(x.total / x.span)}.`,
          `An diesem Tag warst du ${N(n)}-mal aktiv${n > k ? '' : ', hier ein Foto für jedes Mal'}. Im Schnitt ist es ${N(x.total / x.span)}-mal am Tag.`,
        ),
        scene('tag', tr('A pile of photos', 'Ein Stapel Fotos'), ground(385, INK) + b + cat(328, 386, 1.5)),
      );
    },

    pause() {
      const p = x.pause;
      if (!p) return '';
      const st = p.h >= 72 ? pl(Math.round(p.h / 24), 'day') : `${N(p.h)} ${tr('hours', 'Stunden')}`,
        netz = [1, 0.72, 0.46, 0.22]
          .map(
            (k) =>
              `<path d="M${-96 * k} 0Q${-70 * k} ${34 * k} ${-68 * k} ${68 * k}Q${-34 * k} ${70 * k} 0 ${96 * k}"/>`,
          )
          .join('');
      return sec(
        'sun',
        kopf(
          `${st} of silence`,
          `${st} Funkstille`,
          `Your longest break, from ${day(p.d)} at ${p.a} to ${day(p.e)} at ${p.b}. No like, no message, nothing.`,
          `Deine längste Pause: vom ${day(p.d)} um ${p.a} Uhr bis zum ${day(p.e)} um ${p.b} Uhr. Kein Like, keine Nachricht, nichts.`,
        ),
        scene(
          'pause',
          tr('A phone covered in cobwebs next to a cat', 'Ein Handy voller Spinnweben neben einer Katze'),
          rings(300, 100, 40, '#ff9a5c') +
            ground(385, '#8a5a2b') +
            R(-3000, 385, 7000, 9, '#a87339') +
            `<g transform="rotate(-6 150 240)">${R(70, 90, 160, 292, INK, 'rx="24"')}${R(80, 104, 140, 262, LILA, 'rx="12"')}<g transform="translate(220 104)" fill="none" stroke="#fff" stroke-width="2" opacity=".9"><path d="M0 0L-104 0M0 0L-73 73M0 0L0 104M0 0L-96 40M0 0L-40 96"/>${netz}</g><path d="M110 104v120" stroke="#fff" stroke-width="1.8"/><circle cx="110" cy="236" r="13" fill="${RED}"/><path d="M99 230l-13-8M98 238H83M100 244l-12 9M121 230l13-8M122 238h15M120 244l12 9" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><circle cx="106" cy="238" r="2.2" fill="#fff"/><circle cx="114" cy="238" r="2.2" fill="#fff"/></g>` +
            cat(276, 386, 1.9) +
            F(318, 276, 'z', 20) +
            F(334, 254, 'z', 27) +
            F(354, 226, 'z', 35),
        ),
      );
    },

    vorjahr() {
      const p = x.prev;
      if (!p) return '';
      const mx = Math.max(p.alt, p.neu),
        pr = Math.round((p.neu / p.alt - 1) * 100),
        dt = ([m, d]) => new Date(2000, m, d).toLocaleDateString(L, { day: 'numeric', month: 'long' });
      const turm = (px, n, c, l) => {
        const r = Math.max(1, Math.round((n / mx) * 7));
        let b = '';
        for (let i = 0; i < r; i++)
          for (let k = 0; k < 3; k++) b += foto(px + k * 40, 385 - (i + 1) * 40, 39, 39, c);
        return b + F(px + 60, 385 - r * 40 - 13, N(n), 23, mid) + F(px + 60, 410, l, 17, weiss);
      };
      return sec(
        'sky',
        `<h2>${pr > 3 ? tr(`${pr}% more likes than last year`, `${pr} % mehr Likes als im Vorjahr`) : pr < -3 ? tr(`${-pr}% fewer likes than last year`, `${-pr} % weniger Likes als im Vorjahr`) : tr('As many likes as last year', 'So viele Likes wie im Vorjahr')}</h2><p>${tr(`This compares ${dt(p.von)} to ${dt(p.bis)} in both years.`, `Verglichen ist in beiden Jahren der Zeitraum vom ${dt(p.von)} bis zum ${dt(p.bis)}.`)}</p>`,
        scene(
          'vorjahr',
          `${x.year - 1}: ${p.alt}, ${x.year}: ${p.neu}`,
          rings(200, 90, 28, SUN) +
            cloud(150, 160, 0.8) +
            ground(385, INK) +
            turm(28, p.alt, PINK, x.year - 1) +
            turm(252, p.neu, RED, x.year),
        ),
      );
    },

    jahre() {
      const j = x.jahre;
      if (!j) return '';
      const mx = Math.max(...j.map((e) => e[1])),
        ges = j.reduce((a, e) => a + e[1], 0),
        top = j.find((e) => e[1] == mx),
        w = 384 / j.length,
        b = Math.min(w - 5, 60);
      return sec(
        'ink',
        kopf(
          `${N(ges)} likes over the years`,
          `${N(ges)} Likes über die Jahre`,
          `${top[0]} was your wildest year, with ${N(mx)}. ${x.year} is shown in red.`,
          `${top[0]} war dein wildestes Jahr, mit ${N(mx)}. ${x.year} ist rot.`,
        ),
        scene(
          'jahre',
          j.map((e) => e.join(': ')).join(', '),
          sterne() +
            `<circle cx="330" cy="70" r="34" fill="${SUN}"/>` +
            ground(385, BEERE) +
            j
              .map(([y, n], i) => {
                const px = 8 + i * w + (w - b) / 2,
                  H = Math.max(5, (n / mx) * 285),
                  k = Math.max(1, Math.round(H / b));
                let t = '';
                for (let q = 0; q < k; q++)
                  t += foto(
                    px,
                    385 - ((q + 1) * H) / k,
                    b,
                    H / k - 1,
                    y == x.year ? RED : [SKY, PINK, SUN][i % 3],
                  );
                return (
                  t +
                  T(
                    px + b / 2,
                    385 - H - 9,
                    n >= 10000 ? (n / 1000).toLocaleString(L, { maximumFractionDigits: 0 }) + 'k' : N(n),
                    j.length > 7 ? 12 : 15,
                    mid,
                  ) +
                  T(px + b / 2, 407, j.length > 7 ? '’' + String(y).slice(2) : y, 15, weiss)
                );
              })
              .join(''),
        ),
      );
    },

    hashtags() {
      const t = x.tags;
      if (!t?.length) return '';
      const mx = t[0][1],
        f = [SUN, RED, SKY, '#fff', PINK, LILA];
      return sec(
        'pink',
        kopf(
          'What you like, in hashtags',
          'Was du magst, in Hashtags',
          'These were on the posts you liked most often. Tap one to take it out.',
          'Die standen am häufigsten unter Beiträgen, die du gelikt hast. Tipp einen an, um ihn herauszunehmen.',
        ),
        `<div class="s"><div class="mauer">${t
          .map(([w, n], i) => {
            const c = f[(i * 5) % 6];
            return `<button data-w="${i}" style="--g:${n};background-color:${c};color:${c == RED || c == LILA ? '#fff' : INK};font-size:${Math.round(15 + (n / mx) * 10)}px">#${txt(w)}<small>${N(n)}</small></button>`;
          })
          .join('')}</div></div>`,
      );
    },

    post() {
      const d = x.dm;
      if (!d) return '';
      const brief = (px, py, w, r, c) =>
        `<g transform="rotate(${r} ${px} ${py})">${R(px, py, w, w * 0.64, '#fff', 'rx="3"')}<path d="M${px} ${py + 2}l${w / 2} ${w * 0.36} ${w / 2} ${-w * 0.36}" fill="none" stroke="${c}" stroke-width="3"/></g>`;
      return sec(
        'pink',
        kopf(
          `${pl(d.n, 'message')} in your inbox`,
          `${pl(d.n, 'message')} in deinem Postfach`,
          `You wrote ${N(d.sent)} and got ${N(d.got)}, across ${N(d.chats)} chats.${d.gruppe ? ` Your loudest group was “${nm(d.gruppe[0])}” with ${N(d.gruppe[1])}.` : ''}`,
          `${N(d.sent)} hast du geschrieben, ${N(d.got)} bekommen, in ${N(d.chats)} Chats.${d.gruppe ? ` Am lautesten war die Gruppe „${nm(d.gruppe[0])}“ mit ${N(d.gruppe[1])}.` : ''}`,
        ),
        scene(
          'post',
          tr('A mailbox overflowing with letters', 'Ein überquellender Briefkasten'),
          cloud(8, 40, 0.9) +
            ground(385, GRUEN) +
            R(180, 270, 34, 118, '#8a5a2b') +
            brief(228, 96, 92, 14, RED) +
            brief(74, 88, 88, -16, LILA) +
            brief(146, 60, 100, 4, RED) +
            brief(258, 40, 70, -12, LILA) +
            `<path d="M70 282V196a56 56 0 0 1 56-56h154a56 56 0 0 1 56 56v86z" fill="${RED}"/><path d="M70 282V196a56 56 0 0 1 112 0v86z" fill="${BEERE}"/><path d="M84 270v-74a42 42 0 0 1 84 0v74z" fill="${INK}"/>` +
            brief(88, 212, 74, -4, RED) +
            brief(92, 176, 70, 8, LILA) +
            R(262, 96, 10, 66, INK) +
            R(262, 92, 44, 27, SUN) +
            F(258, 238, N(d.n), String(d.n).length > 4 ? 25 : 31, weiss) +
            brief(24, 352, 70, 9, RED) +
            brief(300, 344, 74, -8, LILA) +
            cat(238, 388, 1.2),
        ),
      );
    },

    mensch() {
      const f = x.friend;
      if (!f) return '';
      const m = Math.max(f.sent, f.got, 1),
        tilt = -Math.max(-13, Math.min(13, ((f.sent - f.got) / (f.n || 1)) * 40));
      const last = (n, px, c) => {
        const k = n ? Math.max(1, Math.round((n / m) * 12)) : 0;
        let b = '';
        for (let i = 0; i < k; i++)
          b += foto(px - 48 + (i % 3) * 32, 268 - (Math.floor(i / 3) + 1) * 32, 31, 31, c);
        return b;
      };
      return sec(
        'sky',
        kopf(
          `Your person is ${nm(f.h)}`,
          `Dein Mensch ist ${nm(f.h)}`,
          `${pl(f.n, 'message')} this year${f.streak > 6 ? `, up to ${N(f.streak)} days in a row` : ''}.${f.reels ? ` You sent ${N(f.reels)} posts and reels there too.` : ''}${f.next.length ? ` Next: ${f.next.map(([a, n]) => `${nm(a)} with ${N(n)}`).join(' and ')}.` : ''}`,
          `${pl(f.n, 'message')} in diesem Jahr${f.streak > 6 ? `, bis zu ${N(f.streak)} Tage am Stück` : ''}.${f.reels ? ` Dazu kamen ${N(f.reels)} Beiträge und Reels von dir.` : ''}${f.next.length ? ` Danach: ${f.next.map(([a, n]) => `${nm(a)} mit ${N(n)}`).join(' und ')}.` : ''}`,
        ) + `<p>${streamer()}</p>`,
        scene(
          'saw',
          tr(`A seesaw: you ${f.sent}, them ${f.got}`, `Eine Wippe: du ${f.sent}, gegenüber ${f.got}`),
          rings(200, 100, 32, SUN) +
            cloud(20, 70, 0.8) +
            cloud(300, 50, 0.7) +
            ground(370, INK) +
            `<g id="plank" data-a="${tilt}" style="transform-origin:200px 280px;transform:rotate(${tilt}deg)">${last(f.sent, 70, RED)}${last(f.got, 330, SUN)}${R(8, 268, 384, 14, '#8a5a2b', 'rx="5"')}${R(8, 268, 384, 4, '#c08a50', 'rx="2"')}</g><path d="M200 280 238 370H162Z" fill="#fff"/><path d="M200 280 238 370H200Z" fill="#e6d5da"/><circle cx="200" cy="280" r="8" fill="${INK}"/>` +
            T(70, 400, tr('You ', 'Du ') + N(f.sent), 18, weiss) +
            T(330, 400, tr('Them ', 'Zurück ') + N(f.got), 18, weiss),
        ),
      );
    },

    antwort() {
      const a = x.antwort;
      if (!a) return '';
      const z = (m) =>
          m < 1
            ? `${Math.max(1, Math.round(m * 60))} ${tr('s', 'Sek.')}`
            : m < 90
              ? `${N(m)} min`
              : `${(m / 60).toLocaleString(L, { maximumFractionDigits: 1 })} ${tr('h', 'Std.')}`,
        q = a.ich / a.du,
        weit = (v, w) => 70 + 230 * Math.min(1, Math.max(0.12, Math.min(v, w) / v)),
        bahn = (y, w, c, wer, t) =>
          R(-3000, y, 7000, 104, c) +
          `<path d="M-60 ${y + 104}H3400" stroke="#fff" stroke-width="4" stroke-dasharray="22 14"/>` +
          T(14, y + 24, wer, 16, 'style="fill:#fff"') +
          cat(w, y + 100, 1.7) +
          F(w - 10, y + 72, t, 21, 'text-anchor="end" style="fill:#fff"');
      let ziel = '';
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 2; j++) ziel += R(372 + j * 14, 150 + i * 14, 14, 14, (i + j) % 2 ? '#fff' : INK);
      return sec(
        'red',
        kopf(
          q < 0.9 ? 'You reply faster' : q > 1.1 ? 'They reply faster' : 'You reply equally fast',
          q < 0.9
            ? 'Du antwortest schneller'
            : q > 1.1
              ? 'Die anderen antworten schneller'
              : 'Ihr antwortet gleich schnell',
          `Half of your replies come within ${z(a.ich)}. The people you chat with take ${z(a.du)}.`,
          `Die Hälfte deiner Antworten kommt innerhalb von ${z(a.ich)}. Deine Chatpartner brauchen ${z(a.du)}.`,
        ),
        scene(
          'antwort',
          tr('Two cats racing', 'Zwei Katzen beim Wettrennen'),
          ground(374, INK) +
            bahn(150, weit(a.ich, a.du), '#9a62bf', tr('You', 'Du'), z(a.ich)) +
            bahn(262, weit(a.du, a.ich), '#c4577f', tr('The others', 'Die anderen'), z(a.du)) +
            ziel,
        ),
      );
    },

    emoji() {
      const e = x.emoji;
      if (!e) return '';
      const mx = e.top[0][1];
      let b = '';
      [
        [0, 200],
        [1, 76],
        [2, 324],
      ].forEach(([i, px]) => {
        const t = e.top[i],
          r = Math.max(1, Math.round((t[1] / mx) * 5)),
          y = 390 - r * 38;
        for (let j = 0; j < r; j++)
          for (let k = 0; k < 3; k++)
            b += foto(px - 57 + k * 38, 390 - (j + 1) * 38, 37, 37, [SUN, PINK, SKY][i]);
        b += T(px, y - 18, esc(t[0]), i ? 58 : 78, mid) + T(px, 411, '× ' + N(t[1]), 17, weiss);
      });
      return sec(
        'sun',
        kopf(
          'Your messages in emoji',
          'Deine Nachrichten in Emojis',
          `You sent ${N(e.n)} of them. These three did most of the talking.`,
          `Du hast ${N(e.n)} verschickt. Diese drei haben am meisten geredet.`,
        ),
        scene(
          'emoji',
          e.top.map((t) => `${t[0]} ${t[1]}`).join(', '),
          rings(200, 130, 62, '#ffd48f') + ground(390, INK) + b,
        ),
      );
    },

    lieferung() {
      const r = x.reels;
      if (!r) return '';
      let p = '';
      const k = Math.min(20, Math.max(4, Math.round(Math.sqrt(r.n) * 1.2)));
      for (let i = 0; i < k; i++)
        p += foto(
          34 + (i % 5) * 41,
          262 - Math.floor(i / 5) * 41,
          40,
          40,
          [PINK, SKY, SUN, '#ff7f95'][(i * 3) % 4],
        );
      return sec(
        'sky',
        kopf(
          `${N(r.n)} deliveries`,
          `${N(r.n)} Lieferungen`,
          `That’s how many posts and reels you sent to other people.${r.an ? ` ${nm(r.an[0])} got the most: ${N(r.an[1])}.` : ''}`,
          `So viele Beiträge und Reels hast du an andere geschickt.${r.an ? ` Die meisten gingen an ${nm(r.an[0])}: ${N(r.an[1])}.` : ''}`,
        ),
        scene(
          'lieferung',
          tr(
            'A delivery truck full of photos, driven by a cat',
            'Ein Lieferwagen voller Fotos mit einer Katze am Steuer',
          ),
          rings(330, 60, 28, SUN) +
            cloud(20, 60, 0.8) +
            ground(360, INK) +
            `<path d="M-3000 392H3400" stroke="#fff" stroke-width="5" stroke-dasharray="34 22"/>` +
            p +
            R(24, 302, 228, 36, RED, 'rx="4"') +
            `<path d="M252 338V198h64l48 66v74z" fill="${RED}"/><path d="M266 262v-50h44l34 50z" fill="#fff"/>` +
            cat(276, 263, 0.95) +
            R(16, 330, 356, 14, BEERE, 'rx="6"') +
            [82, 312]
              .map(
                (c) =>
                  `<circle cx="${c}" cy="348" r="29" fill="${INK}"/><circle cx="${c}" cy="348" r="13" fill="#fff"/>`,
              )
              .join(''),
        ),
      );
    },

    stimme() {
      const s = x.stimme;
      if (!s) return '';
      let w = '';
      for (let i = 0; i < 27; i++) {
        const hh = 14 + Math.abs(Math.sin(i * 1.7) * 60 + Math.sin(i * 0.6) * 44);
        w += R(66 + i * 10, 150 - hh / 2, 6, hh, i % 4 ? '#fff' : SUN, 'rx="3"');
      }
      const T1 = s.rufe > 1,
        std =
          s.min >= 120
            ? `${(s.min / 60).toLocaleString(L, { maximumFractionDigits: 1 })} ${tr('hours', 'Stunden')}`
            : pl(s.min, 'minute');
      return sec(
        'ink',
        kopf(
          T1 && s.min ? `${std} on the phone` : `${N(s.ton)} voice messages`,
          T1 && s.min ? `${std} telefoniert` : `${N(s.ton)} Sprachnachrichten`,
          `${T1 ? `That’s ${N(s.rufe)} calls over Instagram. ` : ''}${s.ton ? `There ${s.ton == 1 ? 'was 1 voice message' : `were ${N(s.ton)} voice messages`} in your chats.` : ''}`,
          `${T1 ? `So lange dauerten ${N(s.rufe)} Anrufe über Instagram. ` : ''}${s.ton ? `In deinen Chats ${s.ton == 1 ? 'gab es 1 Sprachnachricht' : `gab es ${N(s.ton)} Sprachnachrichten`}.` : ''}`,
        ),
        scene(
          'stimme',
          tr('Two cats talking through a tin can phone', 'Zwei Katzen mit einem Dosentelefon'),
          R(40, 76, 320, 148, LILA, 'rx="40"') +
            `<path d="M90 222l-14 40 50-40z" fill="${LILA}"/>` +
            w +
            ground(385, BEERE) +
            farbKatze(16, 386, 2.3, '#190720') +
            farbKatze(286, 386, 2.3, '#190720') +
            R(92, 306, 40, 34, '#c9cfe8', 'rx="4"') +
            R(262, 306, 40, 34, '#c9cfe8', 'rx="4"') +
            `<path d="M132 323Q197 352 262 323" stroke="${SUN}" stroke-width="3" fill="none"/>`,
        ),
      );
    },

    kommentare() {
      const c = x.comments;
      if (!c) return '';
      return sec(
        'red',
        kopf(
          `You left ${pl(c.n, 'comment')}`,
          `Du hast ${pl(c.n, 'comment')} geschrieben`,
          `${c.wem ? `Most of them, ${N(c.wem[1])}, went to ${at(c.wem[0])}. ` : ''}${c.quote ? 'This was one of your longest.' : ''}`,
          `${c.wem ? `Die meisten bekam ${at(c.wem[0])}: ${N(c.wem[1])}. ` : ''}${c.quote ? 'Das war einer deiner längsten.' : ''}`,
        ),
        c.quote
          ? `<div class="s"><div class="bub">${txt(c.quote)}</div></div>`
          : scene('komm', tr('A cat', 'Eine Katze'), ground(390, INK) + cat(150, 391, 3)),
      );
    },

    story() {
      const s = x.story;
      if (!s) return '';
      const k = 14;
      let r = '';
      for (let i = 0; i < k; i++) {
        const a = (i / k) * 2 * Math.PI + 0.06,
          e = ((i + 1) / k) * 2 * Math.PI - 0.06,
          p = (t) => `${(200 + 138 * Math.sin(t)).toFixed(1)} ${(200 - 138 * Math.cos(t)).toFixed(1)}`;
        r += `<path d="M${p(a)}A138 138 0 0 1 ${p(e)}" fill="none" stroke="${[SUN, '#ff7f95', RED][i % 3]}" stroke-width="17" stroke-linecap="round"/>`;
      }
      return sec(
        'ink',
        kopf(
          `Front row for ${at(s.h)}`,
          `Erste Reihe bei ${at(s.h)}`,
          `You liked ${N(s.hn)} of their stories, out of ${N(s.n)} in total.${s.spiele ? ` You also joined ${N(s.spiele)} polls, quizzes and questions.` : ''}`,
          `${N(s.hn)} Storys von dort hast du gelikt, insgesamt waren es ${N(s.n)}.${s.spiele ? ` Dazu kamen ${N(s.spiele)} Umfragen, Quizze und Fragen.` : ''}`,
        ),
        scene(
          'story',
          tr('A cat in a story ring', 'Eine Katze in einem Story-Ring'),
          sterne() +
            `<clipPath id="rund"><circle cx="200" cy="200" r="116"/></clipPath><circle cx="200" cy="200" r="116" fill="${PINK}"/><g clip-path="url(#rund)">${rings(250, 130, 34, '#fff')}${R(60, 270, 300, 90, GRUEN)}${cat(132, 330, 4)}</g>` +
            r +
            `<circle cx="304" cy="302" r="37" fill="${INK}"/>` +
            herz(304, 304, 2.5, RED),
          1,
        ),
      );
    },

    suchen() {
      const q = x.search;
      if (!q?.list.length) return '';
      return sec(
        'sun',
        kopf(
          'What were you looking for?',
          'Was hast du da gesucht?',
          'Instagram only keeps your recent searches. Tap × to hide any you’d rather keep to yourself.',
          'Instagram merkt sich nur die letzten Suchen. Mit × blendest du aus, was niemand sehen soll.',
        ),
        `<div class="s"><ul id="q" class="q">${q.list.map(([t, n, d], i) => `<li><svg viewBox="0 0 22 22" width="22" aria-hidden="true"><circle cx="9" cy="9" r="6.5" fill="none" stroke="${RED}" stroke-width="3"/><path d="m14 14 6 6" stroke="${RED}" stroke-width="3.5" stroke-linecap="round"/></svg><span>${txt(t)}<small>${n > 1 ? tr(`${n} times`, `${n}-mal`) + ', ' : ''}${day(d)}</small></span><button data-x="${i}" aria-label="${tr('Hide this search', 'Diese Suche ausblenden')}">×</button></li>`).join('')}</ul></div>`,
      );
    },

    schatz() {
      const n = x.saved,
        t = x.savedTop;
      if (n < 5) return '';
      let g = '';
      for (let i = 0; i < 17; i++)
        g += foto(
          104 + ((i * 47) % 160),
          196 + ((i * 29) % 46),
          38,
          38,
          [PINK, SKY, SUN, '#ff7f95'][i % 4],
          `transform="rotate(${((i * 53) % 50) - 25} ${123 + ((i * 47) % 160)} ${215 + ((i * 29) % 46)})"`,
        );
      return sec(
        'sky',
        kopf(
          `${pl(n, 'post')} saved for later`,
          `${pl(n, 'post')} für später`,
          `${t ? `Most of them came from ${at(t[0])}: ${N(t[1])}. ` : ''}Instagram doesn’t say how many you ever opened again.`,
          `${t ? `Die meisten stammen von ${at(t[0])}: ${N(t[1])}. ` : ''}Wie viele du je wieder geöffnet hast, verrät Instagram nicht.`,
        ),
        scene(
          'schatz',
          tr('A treasure chest full of photos on a beach', 'Eine Schatztruhe voller Fotos am Strand'),
          rings(70, 80, 30, SUN) +
            cloud(150, 30, 0.8) +
            R(-3000, 300, 7000, 40, LILA) +
            `<path d="M-3000 345Q-100 345 60 326T380 330Q600 345 3400 345V3000H-3000z" fill="#f7dca0"/>` +
            `<path d="M352 340Q336 250 350 150" stroke="#8a5a2b" stroke-width="15" fill="none"/><path d="M350 150Q296 118 262 156 306 146 350 154 318 176 312 214 336 178 352 158 378 176 388 212 390 172 356 152 396 146 428 166 404 118 350 150z" fill="${GRUEN}"/>` +
            `<path d="M92 250V196Q92 150 140 150H260Q308 150 308 196V250z" fill="#6d441d"/><path d="M106 250V200Q106 164 142 164H258Q294 164 294 200V250z" fill="#3d2410"/>` +
            g +
            R(92, 262, 216, 104, '#a86a30', 'rx="6"') +
            R(92, 262, 216, 14, SUN) +
            [108, 276].map((p) => R(p, 262, 16, 104, SUN)).join('') +
            R(180, 268, 40, 46, '#e8962a', 'rx="6"') +
            `<circle cx="200" cy="286" r="7" fill="${INK}"/>${R(197, 288, 6, 15, INK)}` +
            cat(20, 386, 1.5),
        ),
      );
    },

    werbung() {
      const w = x.seen;
      if (!w) return '';
      const g = w.post + w.video + w.ad,
        pr = Math.round((w.ad / g) * 100),
        k = Math.round((w.ad / g) * 40);
      let b = '';
      for (let i = 0; i < 40; i++)
        b += foto(34 + (i % 8) * 42, 100 + Math.floor(i / 8) * 34, 41, 33, i < k ? RED : SKY);
      return sec(
        'pink',
        kopf(
          `${pr}% of it was ads`,
          `${pr} % davon war Werbung`,
          `From ${day(w.von)} to ${day(w.bis)} you saw ${N(w.post)} posts, ${N(w.video)} videos and ${N(w.ad)} ads. The export doesn’t go back any further. Ads are red.`,
          `Vom ${day(w.von)} bis zum ${day(w.bis)} hast du ${N(w.post)} Beiträge, ${N(w.video)} Videos und ${N(w.ad)} Anzeigen gesehen. Weiter zurück reicht der Export nicht. Werbung ist rot.`,
        ),
        scene(
          'werbung',
          tr(`A billboard, ${pr}% of it red`, `Eine Plakatwand, davon ${pr} % rot`),
          ground(385, GRUEN) +
            R(70, 270, 14, 120, '#8a5a2b') +
            R(316, 270, 14, 120, '#8a5a2b') +
            R(18, 84, 368, 202, INK, 'rx="8"') +
            b +
            cat(170, 388, 1.7),
        ),
      );
    },

    treue() {
      const f = x.follow;
      if (!f) return '';
      const d = new Date(f.t),
        j = x.year - d.getFullYear(),
        dt = d.toLocaleDateString(L, { month: 'long', year: 'numeric' });
      return sec(
        'sun',
        kopf(
          `${at(f.h)} was first`,
          `${at(f.h)} war zuerst da`,
          `You’ve followed them since ${dt}, longer than anyone else on your list of ${N(f.n)}. New this year: ${N(f.neu)}.`,
          `Seit ${dt} folgst du diesem Account, länger als allen anderen auf deiner Liste mit ${N(f.n)}. Neu in diesem Jahr: ${N(f.neu)}.`,
        ),
        scene(
          'treue',
          tr('An old tree with a heart carved into it', 'Ein alter Baum mit einem eingeritzten Herz'),
          rings(330, 60, 28, '#ff9a5c') +
            ground(388, GRUEN) +
            `<path d="M150 390Q172 330 166 230H234Q228 330 252 390z" fill="#8a5a2b"/><path d="M206 390Q214 320 212 230h22q-6 100 18 160z" fill="#6d441d"/>` +
            [
              [200, 92, 84],
              [118, 150, 62],
              [282, 150, 62],
              [200, 176, 76],
            ]
              .map(
                ([a, b, r], i) =>
                  `<circle cx="${a}" cy="${b}" r="${r}" fill="${i % 2 ? '#47784a' : GRUEN}"/>`,
              )
              .join('') +
            [
              [136, 96],
              [216, 54],
              [256, 146],
              [106, 156],
              [182, 126],
              [236, 186],
              [156, 186],
              [270, 100],
            ]
              .slice(0, Math.max(1, Math.min(8, j + 1)))
              .map(([a, b], i) =>
                foto(
                  a,
                  b,
                  30,
                  30,
                  [PINK, SUN, SKY, '#ff7f95'][i % 4],
                  `transform="rotate(${((i * 17) % 20) - 10} ${a + 15} ${b + 15})"`,
                ),
              )
              .join('') +
            herz(200, 318, 2.7, '#f7dca0') +
            T(200, 321, String(d.getFullYear()), 14, dunkel) +
            cat(276, 390, 1.5),
        ),
      );
    },

    zurueck() {
      const z = x.zurueck;
      if (!z) return '';
      return sec(
        'red',
        kopf(
          z.n ? `${N(z.n)} don’t follow you back` : 'Everyone follows you back',
          z.n ? `${N(z.n)} folgen dir nicht zurück` : 'Alle folgen dir zurück',
          `You follow ${N(z.von)} accounts, and with ${N(z.beide)} of them it’s mutual.${z.list.length ? ' These are the newest on the list.' : ''}`,
          `Du folgst ${N(z.von)} Accounts, bei ${N(z.beide)} beruht es auf Gegenseitigkeit.${z.list.length ? ' Das sind die neuesten auf der Liste.' : ''}`,
        ) + (z.list.length ? `<p>${streamer()}</p>` : ''),
        z.list.length
          ? `<div class="s"><div class="leute">${z.list.map((n) => `<span>${at(n)}</span>`).join('')}</div></div>`
          : scene(
              'zurueck',
              tr('Two cats side by side', 'Zwei Katzen nebeneinander'),
              ground(390, INK) + cat(80, 391, 2.6) + cat(210, 391, 2.6),
            ),
      );
    },

    fans() {
      const f = x.fans;
      if (!f) return '';
      const k = f.n < 50 ? 9 : f.n < 500 ? 18 : 27;
      let b = '';
      for (let r = 0, i = 0; r < 3; r++)
        for (let c = 0; c < 9 && i < k; c++, i++)
          b += farbKatze(-12 + c * 48 + (r % 2 ? 22 : 0), 322 + r * 34, 1.3, ['#8a4fae', LILA, INK][r]);
      return sec(
        'sky',
        kopf(
          `${N(f.n)} new followers`,
          `${N(f.n)} neue Follower`,
          `Your list now has ${N(f.all)}.${f.top[1] > 1 ? ` Your best day was ${day(f.top[0])}, with ${N(f.top[1])}.` : ''} People who left again aren’t in the export.`,
          `Auf deiner Liste stehen jetzt ${N(f.all)}.${f.top[1] > 1 ? ` Dein bester Tag war der ${day(f.top[0])} mit ${N(f.top[1])}.` : ''} Wer wieder gegangen ist, steht nicht im Export.`,
        ),
        scene(
          'fans',
          tr('Cats gathering under a sign', 'Katzen versammeln sich unter einem Schild'),
          rings(330, 50, 28, SUN) +
            cloud(10, 30, 0.8) +
            ground(290, GRUEN) +
            R(92, 150, 12, 150, '#8a5a2b') +
            R(296, 150, 12, 150, '#8a5a2b') +
            R(56, 96, 288, 104, '#6d441d', 'rx="10"') +
            R(64, 104, 272, 88, '#a86a30', 'rx="6"') +
            F(200, 166, '+' + N(f.n), 46, weiss) +
            b,
        ),
      );
    },

    beitraege() {
      const p = x.posts;
      if (!p) return '';
      const teil = [
        [p.post, tr('posts', 'Beiträge')],
        [p.reel, 'Reels'],
        [p.story, 'Storys'],
      ];
      if (lang == 'en') teil[2][1] = 'stories';
      return sec(
        'pink',
        kopf(
          `You shared ${N(p.n)} times`,
          `Du hast ${N(p.n)}-mal etwas geteilt`,
          `${teil.map(([n, w]) => `${N(n)} ${w}`).join(', ')}.${p.bilder > p.post ? ` Your posts held ${N(p.bilder)} photos and videos.` : ''}${p.likes ? ` They got ${N(p.likes)} likes.` : ''}`,
          `${teil.map(([n, w]) => `${N(n)} ${w}`).join(', ')}.${p.bilder > p.post ? ` In deinen Beiträgen stecken ${N(p.bilder)} Fotos und Videos.` : ''}${p.likes ? ` Dafür gab es ${N(p.likes)} Likes.` : ''}`,
        ),
        scene(
          'beitraege',
          tr('A camera on a tripod and a cat', 'Eine Kamera auf einem Stativ und eine Katze'),
          rings(200, 150, 78, '#fff') +
            ground(388, INK) +
            `<path d="M170 250 104 390M200 250v140M230 250l66 140" stroke="#8a5a2b" stroke-width="12" stroke-linecap="round"/>` +
            R(96, 96, 208, 158, RED, 'rx="16"') +
            R(96, 96, 208, 34, BEERE, 'rx="16"') +
            R(150, 74, 78, 30, BEERE, 'rx="6"') +
            R(252, 84, 32, 14, INK, 'rx="4"') +
            `<circle cx="196" cy="184" r="60" fill="#fff"/><circle cx="196" cy="184" r="50" fill="${INK}"/>` +
            F(196, 196, N(p.n), String(p.n).length > 3 ? 24 : 34, weiss) +
            `<circle cx="282" cy="148" r="9" fill="${SUN}"/>` +
            cat(312, 390, 1.6),
        ),
      );
    },

    film() {
      const p = x.posts;
      if (!p || p.n < 5) return '';
      const mx = Math.max(...p.monate),
        mon = p.monate.map((_, i) =>
          new Date(2000, i, 1).toLocaleDateString(L, { month: 'short' }).replace('.', ''),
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
            v = n == mx || !n ? weiss : dunkel;
          b +=
            R(8 + c * 98, y + 22, 90, 64, n == mx ? RED : n ? SKY : LILA, 'rx="5"') +
            F(53 + c * 98, y + 58, N(n), 27, v) +
            T(53 + c * 98, y + 77, mon[m], 13, v);
        }
      }
      return sec(
        'red',
        kopf(
          `${tageLang[p.tag]} is posting day`,
          `${tageLang[p.tag]} ist Posting-Tag`,
          `That’s when you share the most, usually between ${p.stunde}:00 and ${(p.stunde + 1) % 24}:00. The film shows posts, reels and stories per month.`,
          `Da teilst du am meisten, meistens zwischen ${p.stunde} und ${p.stunde + 1} Uhr. Der Film zeigt Beiträge, Reels und Storys pro Monat.`,
        ),
        scene('film', p.monate.map((n, i) => `${mon[i]} ${n}`).join(', '), b, 1),
      );
    },
  };
}
