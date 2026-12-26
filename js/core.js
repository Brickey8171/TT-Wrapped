// Liest einen TikTok-Export (TXT oder JSON) und berechnet die Statistik.
// Zeitangaben im Export sind UTC, gezählt wird in der Zeitzone des Geräts.
const pd = (s) => {
  const m = /(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d):(\d\d)/.exec(s || '');
  return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6])) : null;
};
const vid = (l) => (/video\/(\d{15,20})/.exec(l || '') || [])[1] || '';
const WANT = {
  watch: /(^|\/)(watch|video browsing) history\.txt$/i,
  search: /search(es| history)\.txt$/i,
  likes: /like list\.txt$/i,
  saved: /favorite videos\.txt$/i,
  comments: /(^|\/)comments\.txt$/i,
  dms: /direct messages\.txt$/i,
  buys: /purchases\.txt$/i,
  profile: /profile info(rmation)?\.txt$/i,
  follow: /(^|\/)following\.txt$/i,
  fans: /(^|\/)follower\.txt$/i,
  lives: /watch live history\.txt$/i,
  golive: /(^|\/)go live history\.txt$/i,
  posts: /(^|\/)posts\.txt$/i,
};
const zahl = (s) => +String(s ?? '').replace(/[^\d]/g, '') || 0;
// Ein LIVE aus dem Export: Beginn, Dauer in Minuten, Aufrufe, Likes, Schenkende, Titel
function sendung(a, b, dauer, view, like, gifter, title) {
  const m = /(\d+):(\d\d):(\d\d)/.exec(dauer || '');
  let min =
    a && b
      ? (b - a) / 6e4
      : m
        ? m[1] * 60 + +m[2]
        : /min/i.test(dauer || '')
          ? zahl(dauer)
          : zahl(dauer) / 60;
  if (!(min > 0 && min < 2880)) min = 0;
  return {
    d: a,
    min,
    view: zahl(view),
    like: zahl(like),
    gifter: zahl(gifter),
    title: /^(N\/A|none)?$/i.test(title || '') ? '' : title,
  };
}
function fromText(f) {
  // f: {watch:'…', search:'…', …}
  const recs = (t, re) => {
    const o = [];
    let m;
    while ((m = re.exec(t || ''))) {
      const d = pd(m[1]);
      if (d) o.push([d, m[2].trim(), m[3]]);
    }
    return o;
  };
  const S = 'Date: (\\S+ \\S+)(?: UTC)?\\r?\\n',
    o = {};
  o.watch = recs(f.watch, new RegExp(S + '(?:Video )?Link: (.*)', 'g'));
  o.search = recs(f.search, new RegExp(S + 'Search Term: (.*)', 'g'));
  o.likes = recs(f.likes, new RegExp(S + '(?:Video )?Link: (.*)', 'g'));
  o.saved = recs(f.saved, new RegExp(S + '(?:Video )?Link: (.*)', 'g'));
  o.comments = recs(f.comments, new RegExp(S + 'Comment: (.*)', 'g'));
  o.gifts = recs(f.buys, new RegExp(S + 'Gift Amount: (\\d+)\\r?\\nUsername: (.*)', 'g')).map(([d, n, u]) => [
    d,
    +n,
    (u || '').trim(),
  ]);
  o.dms = [];
  let chat = '';
  for (const l of (f.dms || '').split(/\r?\n/)) {
    let m;
    if ((m = /^>>> Chat History with (.*?):+\s*$/.exec(l))) chat = m[1];
    else if ((m = /^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)(?: UTC)? (\S+?): (.*)$/.exec(l)))
      o.dms.push([pd(m[1]), chat, m[2], /tiktokv?\.com\/.*video/.test(m[3])]);
  }
  o.follow = recs(f.follow, new RegExp(S + 'Username: (.*)', 'g'));
  o.fans = recs(f.fans, new RegExp(S + 'Username: (.*)', 'g'));
  o.lives = [...(f.lives || '').matchAll(/^Date and time: (.*)$/gm)]
    .map((m) => [pd(m[1])])
    .filter((r) => r[0]);
  const bloecke = (t) =>
    (t || '')
      .replace(/\r/g, '')
      .split(/\n\s*\n/)
      .filter((b) => pd(b));
  const feld = (b, k) => (new RegExp('^[^:\\n]*(?:' + k + ')[^:\\n]*: *(.*)$', 'mi').exec(b) || [])[1] || '';
  o.golive = bloecke(f.golive).map((b) => {
    const z = b.match(/\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d/g);
    return sendung(
      pd(z[0]),
      pd(z[1]),
      feld(b, 'duration'),
      feld(b, 'view'),
      feld(b, 'like'),
      feld(b, 'gifter'),
      feld(b, 'title'),
    );
  });
  o.posts = bloecke(f.posts).map((b) => [pd(b), feld(b, 'link'), zahl(feld(b, 'like'))]);
  const p = (k) => (new RegExp('^' + k + ': *(.*)$', 'mi').exec(f.profile || '') || [])[1]?.trim() || '';
  o.user = p('User ?name');
  o.name = p('Nick ?name') || o.user;
  return o;
}
// TXT-Exporte mit nicht englischen Dateinamen oder Beschriftungen:
// Jede Datei wird am Aufbau ihrer Einträge erkannt.
function guessText(files) {
  // [{name,text}]
  const D = '(\\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d:\\d\\d)(?: UTC)?',
    L = '[^:\\n]{1,40}: ?',
    o = { watch: [], search: [], likes: [], saved: [], comments: [], gifts: [], dms: [], user: '', name: '' },
    links = [];
  for (const { name, text: raw } of files) {
    const t = raw.replace(/\r/g, '').replace(/^\uFEFF/, '');
    if (/^>>> /m.test(t) && new RegExp('^' + D + ' \\S+?: ', 'm').test(t)) {
      let chat = '';
      for (const l of t.split('\n')) {
        let m;
        if ((m = /^>>> .*?(\S+?):+\s*$/.exec(l))) chat = m[1];
        else if ((m = new RegExp('^' + D + ' (\\S+?): (.*)$').exec(l)))
          o.dms.push([pd(m[1]), chat, m[2], /tiktokv?\.com\/.*video/.test(m[3])]);
      }
      continue;
    }
    if (!new RegExp('^' + L + D, 'm').test(t)) {
      const p = (k) => (new RegExp('^(?:' + k + '): *(.+)$', 'mi').exec(t) || [])[1]?.trim();
      const u = p('User ?name|Benutzername|Nutzername');
      if (u && !o.user) {
        o.user = u;
        o.name = p('Nick ?name|Spitzname|Anzeigename|Name') || u;
      }
    }
    const R = t
      .split(/\n\s*\n/)
      .map((b) => b.trim().split('\n').slice(-4))
      .map((b) => {
        const i = b.findIndex((l) => new RegExp('^' + L + D + '\\s*$').test(l));
        return i < 0 ? null : b.slice(i);
      })
      .filter((b) => b && b.length > 1);
    if (!R.length) continue;
    const v = (l) => l.slice(l.indexOf(':') + 1).trim(),
      d = (b) => pd(b[0]),
      f = R[0],
      lab = f[1].slice(0, f[1].indexOf(':'));
    if (R.every((b) => b.length == 2) && /video\/\d{15}/.test(f[1]))
      links.push([name, R.map((b) => [d(b), v(b[1])])]);
    else if (f.length == 4 && /^(N\/A|https?:)/.test(v(f[3])) && !/^https?:/.test(v(f[1])))
      o.comments = R.map((b) => [d(b), v(b[1])]);
    else if (f.length == 3 && /^\d+$/.test(v(f[1])) && /^[\w.]+$/.test(v(f[2])))
      o.gifts.push(
        ...R.filter((b) => b.length == 3 && /^\d+$/.test(v(b[1]))).map((b) => [d(b), +v(b[1]), v(b[2])]),
      );
    else if (f.length == 2 && /^follower/i.test(name.split('/').pop()) && /^\S+$/.test(v(f[1])))
      o.fans = R.map((b) => [d(b), v(b[1])]);
    else if (
      f.length == 2 &&
      /following|folge ich|gefolgt|abonnier/i.test(name.split('/').pop()) &&
      /^\S+$/.test(v(f[1]))
    )
      o.follow = R.map((b) => [d(b), v(b[1])]);
    else if (
      f.length == 2 &&
      /such|search|b[uú]s|recherch|ricerc|cerca|pesquis|zoek|arama|szukaj|keres/i.test(
        lab + name.split('/').pop(),
      )
    )
      o.search = R.map((b) => [d(b), v(b[1])]);
  }
  links.sort((a, b) => b[1].length - a[1].length);
  if (links.length) o.watch = links.shift()[1];
  for (const [n, r] of links) {
    const b = n.split('/').pop();
    if (/like|gefällt|gefallt/i.test(b)) o.likes = r;
    else if (/fav/i.test(b)) o.saved = r;
  }
  return o;
}
function fromJSON(j) {
  const find = (o, re) => {
    if (!o || typeof o != 'object') return;
    for (const k in o) if (re.test(k) && o[k]) return o[k];
    for (const k in o) {
      const r = find(o[k], re);
      if (r) return r;
    }
  };
  const arr = (o) => {
    if (Array.isArray(o)) return o;
    if (o && typeof o == 'object')
      for (const k in o) {
        const r = arr(o[k]);
        if (r) return r;
      }
  };
  const get = (o, re) => {
    for (const k in o) if (re.test(k)) return String(o[k] ?? '');
  };
  const list = (re, f) =>
    (arr(find(j, re)) || []).map((r) => [pd(get(r, /^date$/i)), get(r, f) || '']).filter((r) => r[0]);
  const o = {
    watch: list(/^(watch history|video browsing history)$/i, /link/i),
    search: list(/^search(es| history)$/i, /term/i),
    likes: list(/^like list$/i, /link/i),
    saved: list(/^favorite videos$/i, /link/i),
    comments: list(/^comments?$/i, /^comment$/i),
  };
  o.follow = list(/^following( list)?$/i, /user/i);
  o.fans = list(/^follower( list)?$/i, /user/i);
  o.lives = Object.values(find(j, /^watch ?live ?map$/i) || {})
    .map((v) => [pd(v?.WatchTime)])
    .filter((r) => r[0]);
  o.golive = (arr(find(j, /^go live history$/i)) || [])
    .map((r) =>
      sendung(
        pd(get(r, /start ?time/i)),
        pd(get(r, /end ?time/i)),
        get(r, /duration/i),
        get(r, /total ?view/i),
        get(r, /total ?like/i),
        get(r, /gifter/i),
        get(r, /title/i),
      ),
    )
    .filter((r) => r.d);
  o.posts = (arr(find(j, /^(posts|videos)$/i)) || [])
    .map((r) => [pd(get(r, /^date$/i)), get(r, /^link$/i) || '', zahl(get(r, /^likes?/i))])
    .filter((r) => r[0]);
  o.gifts = (arr(find(j, /^send ?gifts?/i)) || [])
    .map((r) => [pd(get(r, /^date$/i)), +get(r, /amount/i) || 0, get(r, /user/i) || ''])
    .filter((r) => r[0] && r[1]);
  o.dms = [];
  const h = find(j, /^chat ?history$/i) || {};
  for (const k in h)
    if (Array.isArray(h[k])) {
      const c = k.replace(/^chat history with /i, '').replace(/:+$/, '');
      for (const m of h[k]) {
        const d = pd(m.Date);
        if (d) o.dms.push([d, c, m.From || '', /tiktokv?\.com\/.*video/.test(m.Content || '')]);
      }
    }
  const p = find(j, /^profile ?map$/i) || {};
  o.user = get(p, /^user ?name$/i) || '';
  o.name = get(p, /^(nick|display) ?name$/i) || o.user;
  return o;
}
const LANDS = [
  ['United Kingdom', 'britisch|brite|großbritannien|uk|gb|british|england|great britain|united kingdom|🇬🇧'],
  ['United States', 'amerika|amerikaner|amerikanisch|usa|united states|american|america|🇺🇸'],
  ['Germany', 'deutsch|deutscher|deutsche|germany|german|deutschland|🇩🇪'],
  ['Austria', 'österreichisch|österreicherin|austria|austrian|österreich|österreicher|🇦🇹'],
  ['Switzerland', 'schweizer|switzerland|swiss|schweiz|🇨🇭'],
  ['France', 'frankreich|französisch|franzose|france|french|🇫🇷'],
  ['Italy', 'italien|italienisch|italiener|italy|italian|🇮🇹'],
  ['Spain', 'spanien|spanisch|spanier|spain|spanish|🇪🇸'],
  ['Portugal', 'portugiesisch|portugiese|portugal|portuguese|🇵🇹'],
  ['Netherlands', 'niederlande|holland|holländer|niederländisch|netherlands|dutch|🇳🇱'],
  ['Belgium', 'belgien|belgisch|belgier|belgium|belgian|🇧🇪'],
  ['Poland', 'polen|polnisch|pole|poland|polish|🇵🇱'],
  ['Hungary', 'ungarn|ungarisch|ungar|hungary|hungarian|🇭🇺'],
  ['Romania', 'rumänien|rumänisch|rumäne|romania|romanian|🇷🇴'],
  ['Greece', 'griechenland|griechisch|grieche|greece|greek|🇬🇷'],
  ['Turkey', 'türkei|türkisch|türke|turkey|turkish|türkiye|🇹🇷'],
  ['Sweden', 'schweden|schwedisch|schwede|sweden|swedish|🇸🇪'],
  ['Norway', 'norwegen|norwegisch|norweger|norway|norwegian|🇳🇴'],
  ['Denmark', 'dänemark|dänisch|däne|denmark|danish|🇩🇰'],
  ['Finland', 'finnland|finnisch|finne|finland|finnish|🇫🇮'],
  ['Ireland', 'irland|irisch|ireland|irish|🇮🇪'],
  ['Slovenia', 'slowenien|slowenisch|slovenia|🇸🇮'],
  ['Croatia', 'kroatien|kroatisch|kroate|croatia|croatian|🇭🇷'],
  ['Serbia', 'serbien|serbisch|serbe|serbia|serbian|🇷🇸'],
  ['Ukraine', 'ukrainisch|ukrainer|ukraine|ukrainian|🇺🇦'],
  ['Russia', 'russland|russisch|russe|russia|russian|🇷🇺'],
  ['Canada', 'kanada|kanadisch|kanadier|canada|canadian|🇨🇦'],
  ['Mexico', 'mexiko|mexikanisch|mexikaner|mexico|mexican|🇲🇽'],
  ['Brazil', 'brasilien|brasilianisch|brasilianer|brazil|brazilian|🇧🇷'],
  ['Argentina', 'argentinien|argentinisch|argentina|🇦🇷'],
  ['India', 'indien|indisch|inder|india|indian|🇮🇳'],
  ['Pakistan', 'pakistanisch|pakistan|pakistani|🇵🇰'],
  ['China', 'chinesisch|chinese|china|chinese|🇨🇳'],
  ['Japan', 'japanisch|japaner|japan|japanese|🇯🇵'],
  ['South Korea', 'südkorea|koreanisch|koreaner|korea|korean|🇰🇷'],
  ['Philippines', 'philippinen|philippines|filipino|🇵🇭'],
  ['Indonesia', 'indonesien|indonesia|🇮🇩'],
  ['Australia', 'australien|australisch|australier|australia|australian|🇦🇺'],
  ['Dominican Republic', 'dominican|dominikanische|🇩🇴'],
  ['South Africa', 'südafrika|south africa|🇿🇦'],
  ['Egypt', 'ägypten|ägyptisch|egypt|egyptian|🇪🇬'],
  ['Nigeria', 'nigerianisch|nigeria|nigerian|🇳🇬'],
].map(([n, r]) => [n, new RegExp('(^|[^\\p{L}])(' + r + ')(?![\\p{L}])', 'iu')]);
// Welche Kommentar-Karten passen, die beste zuerst. Jede braucht genug passende Kommentare.
const EMO =
  /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
function moods(cm, lands) {
  const T = cm.map((c) => c[1]).filter((t) => t && t != 'N/A'),
    n = T.length,
    out = [];
  if (!n) return out;
  const add = (k, hits, share, min, x) => {
      if (hits >= min && hits / n >= share) out.push({ k, hits, score: hits / n / share, ...x });
    },
    pick = (l, max = 110) =>
      [...l].filter((t) => t.length <= max).sort((a, b) => b.length - a.length)[0] || '';
  if (lands) add('lands', T.filter((t) => LANDS.some(([, re]) => re.test(t))).length, 0.05, 4, {});
  const e = {};
  let withE = 0;
  T.forEach((t) => {
    const m = (t.match(EMO) || []).filter((x) => !/[©®™]/.test(x));
    if (m.length) withE++;
    m.forEach((x) => (e[x] = (e[x] || 0) + 1));
  });
  const top = Object.entries(e)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  if (top.length > 1) add('emoji', withE, 0.25, 5, { top });
  const q = T.filter((t) => /\?/.test(t));
  add('ask', q.length, 0.25, 4, { quote: pick(q) });
  const L = T.filter((t) =>
    /(\b(a?ha(ha)+h?|he(he)+|hihi(hi)*|lo+l|lmf?ao+|rofl|xd+)\b|[😂🤣💀😹]|\[laugh)/iu.test(t),
  );
  add('laugh', L.length, 0.15, 4, {});
  const c = T.filter((t) => {
    const l = t.replace(/[^\p{L}]/gu, '');
    return l.length > 4 && l == l.toUpperCase() && l != l.toLowerCase();
  });
  add('caps', c.length, 0.15, 3, { quote: pick(c) });
  const g = T.filter((t) => /(^|\s)@\S/.test(t));
  add('tag', g.length, 0.25, 4, {});
  const nt = cm.filter((c) => c[0].getHours() < 5);
  if (nt.length) {
    const l = nt.reduce((a, b) =>
      b[0].getHours() * 60 + b[0].getMinutes() > a[0].getHours() * 60 + a[0].getMinutes() ? b : a,
    )[0];
    add('night', nt.length, 0.2, 4, {
      late: String(l.getHours()).padStart(2, '0') + ':' + String(l.getMinutes()).padStart(2, '0'),
    });
  }
  const rp = {};
  T.forEach((t) => {
    const k = t.toLowerCase();
    (rp[k] = rp[k] || { t, n: 0 }).n++;
  });
  const R = Object.values(rp).sort((a, b) => b.n - a.n)[0];
  if (R.t.length <= 40) add('again', R.n, 0.08, 3, { quote: R.t });
  const S = T.map((t) => [...t].length).sort((a, b) => a - b),
    mid = S[n >> 1];
  if (n >= 5 && mid <= 14)
    out.push({
      k: 'short',
      mid,
      score: 1 + (14 - mid) / 10,
      quote: [...T].filter((t) => /\p{L}/u.test(t)).sort((a, b) => a.length - b.length)[0] || T[0],
    });
  if (n >= 4 && mid >= 60) out.push({ k: 'long', mid, score: mid / 60, quote: pick(T, 260) });
  out.sort((a, b) => b.score - a.score);
  const lo = pick(T, 220);
  if (lo && !out.some((m) => m.k == 'long')) out.push({ k: 'top', quote: lo });
  return out;
}
function years(o) {
  const c = {};
  for (const [d] of o.watch) c[d.getFullYear()] = (c[d.getFullYear()] || 0) + 1;
  const y = Object.keys(c)
      .map(Number)
      .sort((a, b) => b - a),
    big = y.filter((k) => c[k] >= 200);
  return big.length ? big : y.slice(0, 1);
}
function stats(o, year) {
  const Y = (l) => l.filter((r) => r[0].getFullYear() == year).sort((a, b) => a[0] - b[0]),
    J = new Date(year, 0, 1),
    di = (d) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - J) / 864e5);
  const w = Y(o.watch),
    s = { year, name: o.name || '', total: w.length };
  const hours = Array(24).fill(0),
    months = Array(12).fill(0),
    seen = new Map(),
    days = [];
  w.forEach(([d, l], i) => {
    hours[d.getHours()]++;
    const k = di(d);
    days[k] = (days[k] || 0) + 1;
    const v = vid(l);
    if (v) {
      if (!seen.has(v)) seen.set(v, []);
      seen.get(v).push(k);
    }
    const g = i + 1 < w.length ? (w[i + 1][0] - d) / 1000 : 1e9;
    if (g <= 600) months[d.getMonth()] += Math.min(g, 120) / 3600;
  });
  s.from = days.findIndex((x) => x);
  let end = days.length;
  const last = w[w.length - 1][0];
  if (last.getHours() < 3 && end - 1 > s.from) end--;
  s.days = Array.from({ length: end }, (_, i) => days[i] || 0);
  s.hours = hours;
  s.months = months.map(Math.round);
  s.hrs = Math.round(months.reduce((a, b) => a + b, 0));
  s.uniq = seen.size;
  const run = s.days.slice(s.from);
  s.span = run.length;
  s.on = run.filter((x) => x).length;
  let r = 0;
  s.streak = 0;
  run.forEach((n) => {
    r = n ? r + 1 : 0;
    if (r > s.streak) s.streak = r;
  });
  const act = s.days.map((n, i) => [i, n]).filter((x) => x[1]);
  s.max = act.reduce((a, b) => (b[1] > a[1] ? b : a));
  s.min = act.reduce((a, b) => (b[1] < a[1] ? b : a));
  let a = [0, 0],
    b = [0, 0];
  for (let i = s.from; i < end; i++) {
    const g = (new Date(year, 0, 1 + i).getDay() + 6) % 7 < 5 ? a : b;
    g[0] += s.days[i];
    g[1]++;
  }
  s.wk = Math.round(a[0] / (a[1] || 1));
  s.we = Math.round(b[0] / (b[1] || 1));
  let best = null;
  for (const [v, k] of seen) if (!best || k.length > best[1].length) best = [v, k];
  if (best && best[1].length > 2) {
    const c = {};
    best[1].forEach((k) => (c[k] = (c[k] || 0) + 1));
    s.replay = { id: best[0], n: best[1].length, on: Object.entries(c).map(([k, n]) => [+k, n]) };
  }
  let fresh = 0,
    cnt = 0,
    fast = null,
    old = null;
  for (const [d, l] of w) {
    const v = vid(l);
    if (v.length < 19) continue;
    const m = Number(BigInt(v) >> 32n) * 1000,
      age = (d - m) / 1000;
    if (age < 0 || m < 14e11) continue;
    cnt++;
    if (age < 86400) fresh++;
    if (!fast || age < fast[0]) fast = [age, di(d)];
    if (!old || m < old[0]) old = [m, di(d)];
  }
  if (cnt) s.age = { fresh: fresh / cnt, fast: [Math.round(fast[0]), fast[1]], old };
  const q = Y(o.search);
  if (q.length) {
    const c = new Map();
    q.forEach(([d, t]) => {
      const k = t.toLowerCase();
      if (!k) return;
      const e = c.get(k) || { t, n: 0, d: di(d) };
      e.n++;
      c.set(k, e);
    });
    const all = [...c.values()],
      pick = [],
      add = (e) => {
        if (e && !pick.includes(e)) pick.push(e);
      };
    [...all]
      .filter((e) => e.n > 1)
      .sort((x, y) => y.n - x.n)
      .slice(0, 2)
      .forEach(add);
    add(all[0]);
    [...all]
      .filter((e) => e.t.length < 90 && /\p{L}+\s+\p{L}+\s+\p{L}+/u.test(e.t))
      .sort((x, y) => y.t.length - x.t.length)
      .slice(0, 2)
      .forEach(add);
    add(all[all.length - 1]);
    s.search = {
      n: q.length,
      list: pick.map((e) => [
        e.t.slice(0, 120),
        e.n > 1 ? { n: e.n } : e == all[0] ? 'first' : e == all[all.length - 1] ? 'last' : '',
        e.n > 1 ? null : e.d,
      ]),
    };
  }
  const cm = Y(o.comments);
  if (cm.length) {
    const g = {};
    cm.forEach(([, t]) =>
      LANDS.forEach(([n, re]) => {
        if (re.test(t)) g[n] = (g[n] || 0) + 1;
      }),
    );
    const L = Object.entries(g).sort((x, y) => y[1] - x[1]);
    const long =
      cm
        .map((x) => x[1])
        .filter((t) => t.length <= 220 && !/https?:/.test(t))
        .sort((x, y) => y.length - x.length)[0] || '';
    s.comments = { n: cm.length, long, lands: L.length >= 4 ? L : null, moods: moods(cm, L.length >= 4) };
  } else s.comments = { n: 0, moods: [{ k: 'none' }] };
  const dm = Y(o.dms);
  if (dm.length) {
    const g = {};
    dm.forEach(([d, c, f, l]) => {
      const e = (g[c] = g[c] || { h: c, n: 0, sent: 0, got: 0, first: di(d), last: 0, ds: {} });
      e.n++;
      e.last = di(d);
      e.ds[e.last] = 1;
      if (l) f == c ? e.got++ : e.sent++;
    });
    const L = Object.values(g).sort((x, y) => y.n - x.n),
      f = L[0];
    let m = 0,
      run = 0,
      at = 0;
    for (let i = f.first; i <= f.last; i++) {
      run = f.ds[i] ? run + 1 : 0;
      if (run > m) {
        m = run;
        at = i;
      }
    }
    s.friend = {
      h: f.h,
      n: f.n,
      sent: f.sent,
      got: f.got,
      since: f.first,
      streak: m,
      live: at >= end - 2,
      next: L.slice(1, 3).map((e) => [e.h, e.n]),
    };
  }
  const gf = Y(o.gifts);
  if (gf.length) {
    const u = {},
      d = {};
    let n = 0;
    gf.forEach(([t, k, h]) => {
      n += k;
      u[h] = (u[h] || 0) + k;
      d[di(t)] = (d[di(t)] || 0) + k;
    });
    const U = Object.entries(u).sort((x, y) => y[1] - x[1]);
    s.gifts = {
      n,
      to: U[0][0],
      toN: U[0][1],
      people: U.length,
      on: Object.entries(d)
        .map(([k, v]) => [+k, v])
        .sort((x, y) => y[1] - x[1])
        .slice(0, 4)
        .sort((x, y) => x[0] - y[0]),
      evenings: Object.keys(d).length,
    };
  }
  const lk = Y(o.likes);
  s.saved = Y(o.saved).length;
  if (lk.length) s.likes = { n: lk.length, since: di(lk[0][0]) };
  s.x = extras(o, s, w, Y, di);
  s.namen = namenIn(o, s);
  return s;
}
// Nutzernamen, die in gezeigten Suchen, Kommentaren oder Titeln vorkommen.
// Der Streamer-Modus macht sie dort unkenntlich.
function namenIn(o, s) {
  const x = s.x,
    text = [
      ...(s.search?.list || []).map((r) => r[0]),
      ...(x.words || []).map((r) => r[0]),
      ...(x.night?.list || []).map((r) => r[0]),
      ...(s.comments?.moods || []).map((m) => m.quote || ''),
      x.stream?.top.title || '',
    ]
      .join('\n')
      .toLowerCase(),
    nah = [o.user, o.name, ...o.dms.map((r) => r[1]), ...(o.gifts || []).map((r) => r[2])],
    fern = [...(o.follow || []), ...(o.fans || [])].map((r) => r[1]),
    teile = nah.flatMap((n) => String(n || '').split(/[._\d\s]+/)).filter((n) => n.length >= 5);
  return [...new Set([...nah, ...fern, ...teile].map((n) => String(n || '').toLowerCase()))]
    .filter((n) => n.length >= 3 && n != 'n/a' && text.includes(n))
    .sort((a, b) => b.length - a.length);
}
// Häufige Wörter ohne Aussage, Deutsch und Englisch
const FUELL = new Set(
  'the and for you are was were with this that what how who why when where which from into out off now new old get got did does not can his her him she they them all one two has had have will your our its just like more most than then too very about after before over under between part video videos viral guy meaning happened back original tiktok scene full best fyp edit der die das den dem des ein eine einen einem einer und oder ist sind war mit von vom zum zur für auf aus bei nach vor über unter wie was wer wann warum welche welcher welches nicht auch noch nur ich mich mir dich dir sie wir ihr mein dein kein keine man hat haben wird werden kann doch mal teil neue neuer neues alle alles beim ins'.split(
    ' ',
  ),
);
// Zusätzliche, persönlichere Auswertungen. Was nicht genug Daten hat, fehlt einfach.
function extras(o, s, w, Y, di) {
  const x = {},
    zwei = (n) => String(n).padStart(2, '0'),
    uhr = (d) => zwei(d.getHours()) + ':' + zwei(d.getMinutes()),
    mw = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  // Erstes, rundes und letztes Video
  const meil = [100000, 50000, 25000, 10000, 5000, 1000, 500, 100].find((m) => m < w.length * 0.95);
  const punkt = (i) => ({ nr: i + 1, d: di(w[i][0]), t: uhr(w[i][0]), id: vid(w[i][1]) });
  if (meil) x.first = [punkt(0), punkt(meil - 1), punkt(w.length - 1)];
  // Wochentage, Montag zuerst
  const tag = Array.from({ length: 7 }, () => [0, 0]);
  s.days.slice(s.from).forEach((n, i) => {
    const t = tag[(new Date(s.year, 0, 1 + s.from + i).getDay() + 6) % 7];
    t[0] += n;
    t[1]++;
  });
  if (s.span >= 14) x.week = tag.map(([n, k]) => Math.round(n / (k || 1)));
  // Abstände: Wischen, längste Sitzung, längste Pause
  let kurz = 0,
    a = 0,
    bin = [0, 0],
    pause = [0, 0];
  for (let i = 1; i <= w.length; i++) {
    const g = i < w.length ? (w[i][0] - w[i - 1][0]) / 1000 : Infinity;
    if (g <= 3) kurz++;
    if (i < w.length && g > pause[0]) pause = [g, i];
    if (g > 300) {
      if (w[i - 1][0] - w[a][0] > w[bin[1]][0] - w[bin[0]][0]) bin = [a, i - 1];
      a = i;
    }
  }
  x.swipe = { km: (w.length * 0.08) / 1000, kurz: kurz / w.length };
  const min = Math.round((w[bin[1]][0] - w[bin[0]][0]) / 6e4);
  if (min >= 20)
    x.binge = {
      min,
      n: bin[1] - bin[0] + 1,
      d: di(w[bin[0]][0]),
      a: uhr(w[bin[0]][0]),
      b: uhr(w[bin[1]][0]),
    };
  if (pause[0] > 36e3)
    x.pause = {
      h: Math.round(pause[0] / 3600),
      d: di(w[pause[1] - 1][0]),
      a: uhr(w[pause[1] - 1][0]),
      e: di(w[pause[1]][0]),
      b: uhr(w[pause[1]][0]),
    };
  // Suchwörter und Suchen nach Mitternacht
  const q = Y(o.search),
    wort = {};
  q.forEach(([, t]) =>
    new Set(t.toLowerCase().match(/\p{L}{3,}/gu) || []).forEach((k) => {
      if (!FUELL.has(k)) wort[k] = (wort[k] || 0) + 1;
    }),
  );
  const top = Object.entries(wort)
    .filter((e) => e[1] > 1)
    .sort((m, n) => n[1] - m[1])
    .slice(0, 16);
  if (top.length >= 6) x.words = top;
  const nacht = new Map();
  q.filter(([d, t]) => d.getHours() < 5 && /\p{L}{3,}/u.test(t) && t.length < 70).forEach(([d, t]) =>
    nacht.set(t.toLowerCase(), [t, uhr(d), di(d)]),
  );
  const nl = [...nacht.values()];
  if (nl.length >= 3)
    x.night = {
      n: nl.length,
      list: nl
        .sort((m, n) => n[0].split(' ').length - m[0].split(' ').length || (n[1] > m[1] ? 1 : -1))
        .slice(0, 5)
        .sort((m, n) => (m[1] > n[1] ? 1 : -1)),
    };
  // Besondere Tage
  const fest = [
    ['xmas', 11, 24],
    ['valentin', 1, 14],
    ['halloween', 9, 31],
    ['neujahr', 0, 1],
    ['silvester', 11, 31],
    ['april', 3, 1],
  ]
    .map(([k, m, d]) => [k, di(new Date(s.year, m, d))])
    .filter(([, i]) => i >= s.from && i < s.days.length)
    .slice(0, 4)
    .map(([k, i]) => [k, i, s.days[i]]);
  if (fest.length >= 2)
    x.fest = {
      avg: Math.round(s.days.slice(s.from).reduce((m, n) => m + n, 0) / s.span),
      list: fest.sort((m, n) => m[1] - n[1]),
    };
  // Gespeichert und wirklich noch einmal angesehen
  const sv = Y(o.saved);
  if (sv.length >= 10) {
    const letzt = {};
    w.forEach(([d, l]) => (letzt[vid(l)] = d));
    x.loot = { n: sv.length, again: sv.filter(([d, l]) => letzt[vid(l)] - d > 36e5).length };
  }
  // Wem du am längsten folgst
  const ende = new Date(s.year + 1, 0, 1),
    fo = (o.follow || []).filter(([d, u]) => d < ende && u && u != 'N/A').sort((m, n) => m[0] - n[0]);
  if (fo.length >= 5)
    x.follow = {
      h: fo[0][1],
      t: +fo[0][0],
      n: (o.follow || []).filter((r) => r[0] < ende).length,
      neu: Y(o.follow).length,
    };
  // Gleicher Zeitraum im Vorjahr
  const alt = o.watch.filter((r) => r[0].getFullYear() == s.year - 1);
  if (alt.length > 100) {
    const idx = (d) => mw.slice(0, d.getMonth()).reduce((m, n) => m + n, 0) + d.getDate(),
      von = Math.max(
        alt.reduce((m, r) => Math.min(m, idx(r[0])), 999),
        idx(new Date(s.year, 0, 1 + s.from)),
      ),
      bis = Math.min(
        alt.reduce((m, r) => Math.max(m, idx(r[0])), 0),
        idx(new Date(s.year, 0, s.days.length)),
      ),
      zahl2 = (l) => l.filter((r) => idx(r[0]) >= von && idx(r[0]) <= bis).length;
    const n0 = zahl2(alt),
      n1 = zahl2(w);
    let m = 0,
      rest = von;
    while (rest > mw[m]) rest -= mw[m++];
    let m2 = 0,
      rest2 = bis;
    while (rest2 > mw[m2]) rest2 -= mw[m2++];
    if (bis - von >= 29 && n0 > 100 && n1 > 100)
      x.prev = { alt: n0, neu: n1, von: [m, rest], bis: [m2, rest2] };
  }
  // LIVE geschaut
  const lv = Y(o.lives || []);
  if (lv.length >= 5) {
    const h = Array(24).fill(0);
    lv.forEach(([d]) => h[d.getHours()]++);
    x.live = { n: lv.length, h: h.indexOf(Math.max(...h)), since: di(lv[0][0]) };
  }
  // Für Streamer: eigene LIVEs
  const go = (o.golive || []).filter((r) => r.d && r.d.getFullYear() == s.year).sort((m, n) => m.d - n.d);
  if (go.length) {
    const sum = (k) => go.reduce((m, r) => m + r[k], 0),
      max = (k) => go.reduce((m, r) => (r[k] > m[k] ? r : m)),
      kurzform = (r) => ({
        d: di(r.d),
        min: Math.round(r.min),
        view: r.view,
        like: r.like,
        title: String(r.title || '').slice(0, 80),
      }),
      plan = Array.from({ length: 7 }, () => [0, 0, 0, 0]);
    go.forEach((r) => plan[(r.d.getDay() + 6) % 7][Math.floor(r.d.getHours() / 6)]++);
    x.stream = {
      n: go.length,
      min: Math.round(sum('min')),
      view: sum('view'),
      like: sum('like'),
      gifter: sum('gifter'),
      lang: kurzform(max('min')),
      top: kurzform(max('view')),
      plan,
    };
  }
  // Für alle, die selbst posten
  const po = Y(o.posts || []);
  if (po.length) {
    const b = po.reduce((m, r) => (r[2] > m[2] ? r : m)),
      zaehle = (k, f) => po.reduce((m, r) => (m[f(r[0])]++, m), Array(k).fill(0)),
      wt = zaehle(7, (d) => (d.getDay() + 6) % 7),
      st = zaehle(24, (d) => d.getHours());
    x.posts = {
      n: po.length,
      like: po.reduce((m, r) => m + r[2], 0),
      top: { d: di(b[0]), like: b[2], id: vid(b[1]) },
      best: [...po]
        .sort((m, r) => r[2] - m[2])
        .slice(0, 3)
        .map((r) => ({ d: di(r[0]), like: r[2], id: vid(r[1]) })),
      monate: zaehle(12, (d) => d.getMonth()),
      tag: wt.indexOf(Math.max(...wt)),
      stunde: st.indexOf(Math.max(...st)),
      reihe: po.slice(-24).map((r) => [di(r[0]), r[2]]),
    };
  }
  const fans = Y(o.fans || []);
  if (fans.length >= 10) {
    const t = {};
    fans.forEach(([d]) => (t[di(d)] = (t[di(d)] || 0) + 1));
    const b = Object.entries(t).reduce((m, r) => (r[1] > m[1] ? r : m));
    x.fans = { n: fans.length, all: o.fans.filter((r) => r[0] < ende).length, top: [+b[0], b[1]] };
  }
  return x;
}
if (typeof module != 'undefined') module.exports = { guessText, fromText, fromJSON, stats, years, WANT };
