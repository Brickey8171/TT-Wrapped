// Liest einen Instagram-Export (JSON) und berechnet die Statistik.
// Instagram benutzt je nach Alter des Exports verschiedene Aufbauten:
//   string_list_data, string_map_data (Beschriftungen in der Sprache des Kontos)
//   und seit Ende 2025 label_values. Alle drei werden gelesen.
const WANT = {
  likes: /likes\/liked_posts[^/]*\.json$/i,
  clikes: /likes\/liked_comments[^/]*\.json$/i,
  comments: /comments\/(post_comments|reels_comments|hype)[^/]*\.json$/i,
  slikes: /story_interactions\/(story_likes|emoji_story_reactions)[^/]*\.json$/i,
  spiele: /story_interactions\/(polls|quizzes|questions|emoji_sliders|countdowns)[^/]*\.json$/i,
  saved: /saved\/saved_posts[^/]*\.json$/i,
  followers: /followers_and_following\/followers[^/]*\.json$/i,
  following: /followers_and_following\/following(_\d+)?\.json$/i,
  dms: /messages\/inbox\/[^/]+\/message_\d+\.json$/i,
  posts: /(media|content)\/posts_\d+\.json$/i,
  reels: /(media|content)\/reels[^/]*\.json$/i,
  stories: /(media|content)\/stories[^/]*\.json$/i,
  search: /recent_searches\/[^/]+\.json$/i,
  me: /personal_information\/personal_information\.json$/i,
  gposts: /ads_and_topics\/posts_viewed\.json$/i,
  gvideos: /ads_and_topics\/videos_watched\.json$/i,
  gads: /ads_and_topics\/ads_viewed\.json$/i,
};
const artVon = (name) => {
  for (const k in WANT) if (WANT[k].test('/' + name)) return k;
};
// Einzeln ausgewählte Dateien haben keinen Ordner im Namen
const artOhneOrdner = (name) => {
  const n = name.split('/').pop();
  for (const [re, k] of [
    [/^liked_posts/i, 'likes'],
    [/^liked_comments/i, 'clikes'],
    [/^(post|reels)_comments/i, 'comments'],
    [/^story_likes/i, 'slikes'],
    [/^saved_posts/i, 'saved'],
    [/^followers(_\d+)?\.json/i, 'followers'],
    [/^following(_\d+)?\.json/i, 'following'],
    [/^message_\d+/i, 'dms'],
    [/^posts_\d+/i, 'posts'],
    [/^reels\.json/i, 'reels'],
    [/^stories\.json/i, 'stories'],
    [/^personal_information\.json/i, 'me'],
  ])
    if (re.test(n)) return k;
};
// Instagram speichert Umlaute und Emojis doppelt kodiert
const klar = (s) => {
  s = String(s ?? '');
  if (!/[\u0080-\u00ff]/.test(s) || /[^\u0000-\u00ff]/.test(s)) return s;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, (c) => c.charCodeAt(0)));
  } catch {
    return s;
  }
};
const ausLink = (h) => (/instagram\.com\/(?:_u\/)?([\w.]+)\/?(?:\?.*)?$/.exec(h || '') || [])[1] || '';
const datum = (t) => (t > 0 ? new Date(t > 1e11 ? +t : t * 1000) : null);
// Macht aus jedem Aufbau eine Liste [Datum, Account, Text, Link]
function eintraege(j) {
  const L = Array.isArray(j)
      ? j
      : Object.values(j || {})
          .filter(Array.isArray)
          .flat(),
    out = [];
  for (const r of L) {
    if (!r || typeof r != 'object') continue;
    if (Array.isArray(r.string_list_data) && r.string_list_data.length) {
      for (const e of r.string_list_data)
        out.push([
          datum(e.timestamp),
          klar(r.title) || ausLink(e.href) || klar(e.value),
          klar(e.value),
          e.href || '',
        ]);
    } else if (r.string_map_data) {
      const E = Object.entries(r.string_map_data).map(([k, v]) => [klar(k), v || {}]),
        zeit = E.find(([, v]) => v.timestamp > 0)?.[1].timestamp,
        werte = E.filter(([, v]) => v.value && !(v.timestamp > 0)),
        wer = werte.find(([k]) => /owner|author|user|inhaber|besitz|autor|benutzer|nutzer|konto/i.test(k)),
        was = werte.find((w) => w != wer),
        zweiter = !wer && werte.length > 1 ? werte[1] : null;
      out.push([
        datum(zeit),
        klar(r.title) || klar(wer?.[1].value || zweiter?.[1].value) || '',
        klar(was?.[1].value || wer?.[1].value),
        E.find(([, v]) => v.href)?.[1].href || '',
      ]);
    } else if (Array.isArray(r.label_values)) {
      const flach = [];
      const tags = [];
      for (const v of r.label_values)
        if (/hashtag/i.test(v?.title || '') && Array.isArray(v.dict))
          for (const h of v.dict) tags.push(klar(h?.dict?.[0]?.value).toLowerCase());
      const lauf = (v, inhaber) => {
        if (v && /hashtag/i.test(v.title || '')) return;
        if (Array.isArray(v)) return v.forEach((x) => lauf(x, inhaber));
        if (!v || typeof v != 'object') return;
        if (v.dict || v.vec) return lauf(v.dict || v.vec, true);
        if (v.value != null || v.href)
          flach.push({ k: klar(v.label), v: klar(v.value), h: v.href || '', o: inhaber });
      };
      lauf(r.label_values, false);
      const url = flach.find((f) => /^https?:/.test(f.h || f.v)),
        innen = flach.filter((f) => f.o && !/^https?:/.test(f.v) && /^[\w.]{1,30}$/.test(f.v)),
        wer = flach.find((f) => /user ?name|benutzername|nutzername/i.test(f.k)) || innen[innen.length - 1],
        text = flach.filter((f) => !f.o && f.v && !/^https?:/.test(f.v));
      out.push([
        datum(r.timestamp || r.label_values.find((v) => v?.timestamp_value > 0)?.timestamp_value),
        wer?.v || klar(r.title) || '',
        (text.find((f) => /comment|kommentar|search|such/i.test(f.k)) || text[0])?.v || '',
        url ? url.h || url.v : '',
        1,
        tags,
      ]);
    } else if (r.media || r.creation_timestamp) {
      const m = Array.isArray(r.media) ? r.media : [r],
        t = r.creation_timestamp || m[0]?.creation_timestamp;
      out.push([datum(t), '', klar(r.title || m[0]?.title), '', Math.max(1, m.length), r.like_count || 0]);
    }
  }
  return out.filter((r) => r[0]);
}
const EMO =
  /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const emojis = (t) => (t.match(EMO) || []).filter((x) => !/[©®™]/.test(x));
const nurReaktion = (t) =>
  /^(liked a message|gefällt eine nachricht)|(reacted|reagiert).{0,40}(message|nachricht)|(message|nachricht).{0,20}(reacted|reagiert)/i.test(
    t,
  );

// dateien: [{ art, json }]
function lesen(dateien) {
  const o = { user: '', name: '' };
  for (const k in WANT) o[k] = [];
  const faden = new Map();
  for (const { art, json } of dateien) {
    if (art == 'dms') {
      const id = json.thread_path || klar(json.title),
        f = faden.get(id) || {
          titel: klar(json.title),
          leute: (json.participants || []).map((p) => klar(p.name)),
          m: [],
        };
      for (const m of json.messages || []) {
        const d = datum(m.timestamp_ms),
          t = klar(m.content);
        if (!d || nurReaktion(t)) continue;
        const l = m.share?.link || '';
        f.m.push({
          d,
          von: klar(m.sender_name),
          e: l ? [] : emojis(t),
          reel: /instagram\.com\/(reel|p|tv)\//.test(l),
          ton: m.audio_files?.length ? 1 : 0,
          ruf: m.call_duration > 0 ? m.call_duration : 0,
        });
      }
      faden.set(id, f);
    } else if (art == 'me') {
      const p = Object.values(json).flat()[0]?.string_map_data || {};
      for (const [k, v] of Object.entries(p)) {
        if (/^(username|benutzername|nutzername)$/i.test(klar(k))) o.user = klar(v.value);
        if (/^name$/i.test(klar(k))) o.name = klar(v.value);
      }
    } else if (o[art]) o[art].push(...eintraege(json));
  }
  o.faden = [...faden.values()];
  // Der eigene Name steht als einziger in (fast) jedem Chat
  const z = {};
  o.faden.forEach((f) =>
    new Set([...f.leute, ...f.m.map((m) => m.von)]).forEach((n) => (z[n] = (z[n] || 0) + 1)),
  );
  o.ich =
    [o.name, o.user].find((n) => n && z[n]) ||
    Object.entries(z).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    o.name;
  if (o.faden.length == 1 && o.faden[0].leute.length == 2 && !z[o.name] && !z[o.user])
    o.ich = o.faden[0].leute.find((n) => n != o.faden[0].titel) || o.ich;
  o.name ||= o.user;
  return o;
}
// Alles, was man selbst getan hat, als Liste von Zeitpunkten
const taten = (o) => [
  ...o.likes.map((r) => r[0]),
  ...o.clikes.map((r) => r[0]),
  ...o.slikes.map((r) => r[0]),
  ...o.spiele.map((r) => r[0]),
  ...o.comments.map((r) => r[0]),
  ...o.saved.map((r) => r[0]),
  ...o.posts.map((r) => r[0]),
  ...o.reels.map((r) => r[0]),
  ...o.stories.map((r) => r[0]),
  ...o.faden.flatMap((f) => f.m.filter((m) => m.von == o.ich).map((m) => m.d)),
];
function years(o) {
  const c = {};
  for (const d of taten(o)) c[d.getFullYear()] = (c[d.getFullYear()] || 0) + 1;
  const y = Object.keys(c)
      .map(Number)
      .sort((a, b) => b - a),
    big = y.filter((k) => c[k] >= 100);
  return big.length ? big : y.slice(0, 1);
}
function stats(o, year) {
  const J = new Date(year, 0, 1),
    di = (d) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - J) / 864e5),
    im = (d) => d.getFullYear() == year,
    Y = (l) => l.filter((r) => im(r[0])).sort((a, b) => a[0] - b[0]),
    uhr = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
    rang = (l) => {
      const c = {};
      l.forEach((k) => k && (c[k] = (c[k] || 0) + 1));
      return Object.entries(c).sort((a, b) => b[1] - a[1]);
    };
  const s = { year, name: o.name || '', days: [], hours: Array(24).fill(0) },
    T = taten(o)
      .filter(im)
      .sort((a, b) => a - b);
  s.total = T.length;
  T.forEach((d) => {
    const k = di(d);
    s.days[k] = (s.days[k] || 0) + 1;
    s.hours[d.getHours()]++;
  });
  s.from = Math.max(
    0,
    s.days.findIndex((x) => x),
  );
  s.days = Array.from({ length: s.days.length }, (_, i) => s.days[i] || 0);
  const lauf = s.days.slice(s.from);
  s.span = lauf.length;
  s.on = lauf.filter((x) => x).length;
  let r = 0;
  s.streak = 0;
  lauf.forEach((n) => (s.streak = Math.max(s.streak, (r = n ? r + 1 : 0))));
  s.max = s.days.reduce((m, n, i) => (n > m[1] ? [i, n] : m), [0, 0]);
  const wt = Array.from({ length: 7 }, () => [0, 0]);
  lauf.forEach((n, i) => {
    const w = wt[(new Date(year, 0, 1 + s.from + i).getDay() + 6) % 7];
    w[0] += n;
    w[1]++;
  });
  if (s.span >= 14) s.week = wt.map(([n, k]) => Math.round(n / (k || 1)));
  let pause = [0, 0];
  for (let i = 1; i < T.length; i++) if (T[i] - T[i - 1] > pause[0]) pause = [T[i] - T[i - 1], i];
  if (pause[0] > 432e5)
    s.pause = {
      h: Math.round(pause[0] / 36e5),
      d: di(T[pause[1] - 1]),
      a: uhr(T[pause[1] - 1]),
      e: di(T[pause[1]]),
      b: uhr(T[pause[1]]),
    };
  // Likes
  const lk = Y(o.likes),
    cl = Y(o.clikes),
    sl = Y(o.slikes);
  s.likes = { post: lk.length, comment: cl.length, story: sl.length, n: lk.length + cl.length + sl.length };
  const lt = rang(lk.map((x) => x[1]));
  if (lt.length >= 3 && lt[0][1] >= 5) s.fav = { top: lt.slice(0, 3), n: lt.length };
  if (lk.length >= 20) {
    // Meiste Likes innerhalb von 10 Minuten
    let a = 0,
      b = [0, 0];
    lk.forEach((x, i) => {
      while (x[0] - lk[a][0] > 6e5) a++;
      if (i - a + 1 > b[0]) b = [i - a + 1, a];
    });
    s.rausch = { n: b[0], d: di(lk[b[1]][0]), t: uhr(lk[b[1]][0]) };
  }
  const st = rang(sl.map((x) => x[1]));
  if (sl.length >= 5 && st.length)
    s.story = { n: sl.length, h: st[0][0], hn: st[0][1], spiele: Y(o.spiele).length };
  // Hashtags aus gelikten Beiträgen (nur im neueren Aufbau enthalten)
  const ht = rang(
    lk
      .flatMap((x) => [...new Set(x[5] || [])])
      .filter(
        (t) =>
          /\p{L}/u.test(t) &&
          t.length <= 18 &&
          !/^(fyp|foryou|foryoupage|fy|viral|viralreels|viralvideos?|explore|explorepage|reels?|reelsinstagram|instareels?|insta|instagram|instagood|trending|trend|like4like|follow|followme|love|video|reelitfeelit)$/.test(
            t,
          ),
      ),
  );
  if (ht.length >= 6 && ht[2][1] > 1) s.tags = ht.slice(0, 12);
  const jz = {};
  o.likes.forEach((x) => (jz[x[0].getFullYear()] = (jz[x[0].getFullYear()] || 0) + 1));
  const jl = Object.entries(jz).map(([j, n]) => [+j, n]);
  if (jl.length >= 3) s.jahre = jl.sort((a, b) => a[0] - b[0]).slice(-9);
  // Vergleich mit dem Vorjahr, nur über denselben Zeitraum
  const vor = o.likes.filter((x) => x[0].getFullYear() == year - 1),
    alt = o.likes.reduce((m, x) => (x[0] < m ? x[0] : m), new Date());
  if (lk.length >= 50 && vor.length >= 50) {
    const mt = (d) => d.getMonth() * 100 + d.getDate(),
      von = alt.getFullYear() < year - 1 ? 1 : mt(alt),
      bis = mt(T[T.length - 1]),
      zahl = (l) => l.filter((x) => mt(x[0]) >= von && mt(x[0]) <= bis).length,
      a = zahl(vor),
      b = zahl(lk);
    if (bis - von >= 100 && a >= 50 && b >= 50)
      s.prev = {
        alt: a,
        neu: b,
        von: [Math.floor(von / 100), von % 100],
        bis: [Math.floor(bis / 100), bis % 100],
      };
  }
  // Nachrichten
  const F = o.faden
    .map((f) => ({ ...f, m: f.m.filter((m) => im(m.d)).sort((a, b) => a.d - b.d) }))
    .filter((f) => f.m.length);
  if (F.length) {
    const alle = F.flatMap((f) => f.m),
      mein = alle.filter((m) => m.von == o.ich),
      // Ein echtes Gespräch zählt mehr als ein Chat, in dem nur einer schreibt
      wert = (f) => {
        const v = f.m.filter((m) => m.von == o.ich).length;
        return Math.sqrt(v * (f.m.length - v));
      },
      zwei = F.filter((f) => f.leute.length <= 2).sort(
        (a, b) => wert(b) - wert(a) || b.m.length - a.m.length,
      ),
      median = (l) => l.sort((a, b) => a - b)[l.length >> 1];
    s.dm = { n: alle.length, sent: mein.length, got: alle.length - mein.length, chats: F.length };
    const g = F.filter((f) => f.leute.length > 2).sort((a, b) => b.m.length - a.m.length)[0];
    if (g) s.dm.gruppe = [g.titel, g.m.length];
    const f = zwei[0];
    if (f && f.m.length >= 10) {
      const tage = [...new Set(f.m.map((m) => di(m.d)))];
      let lang = 1,
        k = 1;
      for (let i = 1; i < tage.length; i++)
        lang = Math.max(lang, (k = tage[i] == tage[i - 1] + 1 ? k + 1 : 1));
      const v = f.m.filter((m) => m.von == o.ich).length;
      s.friend = {
        h: f.titel,
        n: f.m.length,
        sent: v,
        got: f.m.length - v,
        streak: lang,
        reels: f.m.filter((m) => m.reel && m.von == o.ich).length,
        next: zwei.slice(1, 3).map((x) => [x.titel, x.m.length]),
      };
    }
    // Antwortzeit: nur in Zweierchats und nur, wenn die Antwort innerhalb von 12 Stunden kam
    const ich = [],
      du = [];
    zwei.forEach((f) => {
      for (let i = 1; i < f.m.length; i++) {
        const a = f.m[i - 1],
          b = f.m[i],
          g = (b.d - a.d) / 6e4;
        if (a.von != b.von && g <= 720) (b.von == o.ich ? ich : du).push(g);
      }
    });
    if (ich.length >= 20 && du.length >= 20) s.antwort = { ich: median(ich), du: median(du) };
    const em = rang(mein.flatMap((m) => m.e));
    if (em.length >= 3 && em[2][1] >= 2)
      s.emoji = { top: em.slice(0, 3), n: em.reduce((a, b) => a + b[1], 0) };
    const reels = mein.filter((m) => m.reel).length;
    if (reels >= 5)
      s.reels = {
        n: reels,
        an: rang(F.flatMap((f) => f.m.filter((m) => m.reel && m.von == o.ich).map(() => f.titel)))[0],
      };
    const rufe = alle.filter((m) => m.ruf),
      ton = alle.filter((m) => m.ton).length;
    if (rufe.length >= 2 || ton >= 10)
      s.stimme = { rufe: rufe.length, min: Math.round(rufe.reduce((a, m) => a + m.ruf, 0) / 60), ton };
  }
  // Kommentare
  const cm = Y(o.comments);
  if (cm.length) {
    const texte = cm.map((x) => x[2]).filter(Boolean),
      wem = rang(cm.map((x) => x[1]).filter((n) => n != o.user));
    s.comments = {
      n: cm.length,
      quote:
        [...texte]
          .filter((t) => t.length <= 200 && !/https?:/.test(t))
          .sort((a, b) => b.length - a.length)[0] || '',
      wem: wem[0] && wem[0][1] > 1 ? wem[0] : null,
    };
  }
  s.saved = Y(o.saved).length;
  const sv = rang(Y(o.saved).map((x) => x[1]));
  if (sv.length && sv[0][1] > 1) s.savedTop = sv[0];
  // Suchen
  const q = Y(o.search).filter((x) => x[2] || x[1]);
  if (q.length >= 3) {
    const c = new Map();
    q.forEach((x) => {
      const t = x[2] || x[1],
        e = c.get(t.toLowerCase()) || { t, n: 0, d: 0 };
      e.n++;
      e.d = di(x[0]);
      c.set(t.toLowerCase(), e);
    });
    s.search = {
      n: q.length,
      list: [...c.values()]
        .sort((a, b) => b.n - a.n || b.d - a.d)
        .slice(0, 6)
        .map((e) => [e.t, e.n, e.d]),
    };
  }
  // Follower
  const ende = new Date(year + 1, 0, 1),
    eins = (l) => [...new Map(l.map((x) => [x[1].toLowerCase(), x])).values()].filter((x) => x[1]),
    fw = eins(o.followers),
    fg = eins(o.following),
    alteste = fg.filter((x) => x[0] < ende).sort((a, b) => a[0] - b[0]);
  if (alteste.length >= 5)
    s.follow = { h: alteste[0][1], t: +alteste[0][0], n: alteste.length, neu: Y(fg).length };
  const neu = Y(fw);
  if (neu.length >= 3) {
    const t = rang(neu.map((x) => String(di(x[0]))));
    s.fans = { n: neu.length, all: fw.length, top: [+t[0][0], t[0][1]] };
  }
  if (fw.length >= 5 && fg.length >= 5) {
    const hat = new Set(fw.map((x) => x[1].toLowerCase())),
      nicht = fg.filter((x) => !hat.has(x[1].toLowerCase())).sort((a, b) => b[0] - a[0]);
    s.zurueck = {
      n: nicht.length,
      von: fg.length,
      beide: fg.length - nicht.length,
      list: nicht.slice(0, 8).map((x) => x[1]),
    };
  }
  // Eigene Beiträge
  const po = Y(o.posts),
    re = Y(o.reels),
    so = Y(o.stories),
    alles = [...po, ...re, ...so];
  if (alles.length) {
    const mon = Array(12).fill(0),
      tag = Array(7).fill(0),
      std = Array(24).fill(0);
    alles.forEach(([d]) => (mon[d.getMonth()]++, tag[(d.getDay() + 6) % 7]++, std[d.getHours()]++));
    s.posts = {
      post: po.length,
      reel: re.length,
      story: so.length,
      n: alles.length,
      likes: po.reduce((a, x) => a + (x[5] || 0), 0),
      bilder: po.reduce((a, x) => a + (x[4] || 1), 0),
      monate: mon,
      tag: tag.indexOf(Math.max(...tag)),
      stunde: std.indexOf(Math.max(...std)),
    };
  }
  // Gesehen: Instagram liefert davon nur die letzten Tage
  const gs = [Y(o.gposts), Y(o.gvideos), Y(o.gads)],
    g = gs.flat();
  if (g.length >= 20 && gs[2].length) {
    const a = g.reduce((m, x) => (x[0] < m ? x[0] : m), g[0][0]),
      b = g.reduce((m, x) => (x[0] > m ? x[0] : m), g[0][0]);
    s.seen = {
      post: gs[0].length,
      video: gs[1].length,
      ad: gs[2].length,
      von: di(a),
      bis: di(b),
      top: rang(gs[2].map((x) => x[1] || x[2]))[0]?.[0] || '',
    };
  }
  s.namen = namenIn(o, s);
  return s;
}
// Namen, die in gezeigten Kommentaren und Suchen vorkommen (für den Streamer-Modus)
function namenIn(o, s) {
  const text = [s.comments?.quote || '', ...(s.search?.list || []).map((x) => x[0])].join('\n').toLowerCase(),
    alle = [
      o.user,
      o.name,
      o.ich,
      ...o.faden.flatMap((f) => [f.titel, ...f.leute]),
      ...['followers', 'following', 'likes', 'slikes', 'comments', 'search'].flatMap((k) =>
        o[k].map((x) => x[1]),
      ),
    ];
  return [...new Set(alle.map((n) => String(n || '').toLowerCase()))]
    .filter((n) => n.length >= 3 && text.includes(n))
    .sort((a, b) => b.length - a.length);
}
if (typeof module != 'undefined')
  module.exports = { WANT, artVon, artOhneOrdner, klar, eintraege, lesen, stats, years };
