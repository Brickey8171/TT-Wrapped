const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../tiktok/js/core.js');
const { beispiel, alsText } = require('./beispieldaten.js');

const englisch = (dateien) => {
  const f = {};
  for (const d of dateien) for (const k in core.WANT) if (core.WANT[k].test(d.name)) f[k] = d.text;
  return core.fromText(f);
};

for (const jahr of [2024, 2027, 2031]) {
  const daten = beispiel(jahr);
  const json = core.stats(core.fromJSON(daten), jahr);

  test(`${jahr}: Jahr wird erkannt und gezählt`, () => {
    assert.deepEqual(core.years(core.fromJSON(daten)), [jahr]);
    assert.equal(json.total, daten['Your Activity']['Watch History'].VideoList.length);
    assert.equal(json.name, 'Alex');
    assert.equal(json.replay.n, 18);
    assert.equal(json.friend.h, 'mia.beispiel');
    assert.equal(json.gifts.n, 100);
  });

  test(`${jahr}: englische TXT-Dateien ergeben dasselbe wie JSON`, () => {
    assert.deepEqual(core.stats(englisch(alsText(daten, false)), jahr), json);
  });

  test(`${jahr}: deutsche TXT-Dateien ergeben dasselbe wie JSON`, () => {
    assert.deepEqual(core.stats(core.guessText(alsText(daten, true)), jahr), json);
  });
}

test('Shop-Verlauf wird nicht mit dem Wiedergabeverlauf verwechselt', () => {
  assert.equal(core.WANT.watch.test('TikTok/TikTok Shop/Product Browsing History.txt'), false);
  assert.equal(core.WANT.watch.test('TikTok/Your Activity/Watch History.txt'), true);
});

test('Wer nichts kommentiert, bekommt die passende Karte', () => {
  const daten = beispiel(2027);
  delete daten.Comment;
  assert.equal(core.stats(core.fromJSON(daten), 2027).comments.moods[0].k, 'none');
});

test('Eigene LIVEs und Beiträge werden ausgewertet', () => {
  const daten = beispiel(2027, true);
  const liste = daten['Tiktok Live']['Go Live History'].GoLiveList;
  const { x } = core.stats(core.fromJSON(daten), 2027);
  assert.equal(x.stream.n, 24);
  assert.equal(
    x.stream.view,
    liste.reduce((s, l) => s + +l.TotalView, 0),
  );
  assert.equal(
    x.stream.min,
    liste.reduce((s, l) => s + parseInt(l.LiveDuration), 0),
  );
  assert.equal(
    x.stream.plan.flat().reduce((a, b) => a + b, 0),
    24,
  );
  assert.equal(x.posts.n, 31);
  assert.equal(x.live.n, 22);
  assert.equal(
    x.posts.monate.reduce((a, b) => a + b, 0),
    31,
  );
  assert.ok(x.posts.best[0].like >= x.posts.best[1].like && x.posts.best[1].like >= x.posts.best[2].like);
  assert.equal(x.fans.n, 214);
  assert.ok(
    Math.abs(x.swipe.km - (daten['Your Activity']['Watch History'].VideoList.length * 8) / 1e5) < 1e-6,
  );
});

test('Ohne eigene LIVEs gibt es keine Streamer-Seiten', () => {
  const { x } = core.stats(core.fromJSON(beispiel(2027)), 2027);
  assert.equal(x.stream, undefined);
  assert.equal(x.posts, undefined);
});

test('Vorjahr wird nur über denselben Zeitraum verglichen', () => {
  const o = core.fromJSON(beispiel(2028));
  const alt = core.fromJSON(beispiel(2027));
  o.watch = o.watch.concat(alt.watch.filter((r) => r[0].getMonth() >= 9));
  const { x } = core.stats(o, 2028);
  assert.deepEqual(x.prev.von, [9, 1]);
  assert.ok(x.prev.neu < o.watch.length / 2);
});

test('Namen in Suchen werden für den Streamer-Modus erkannt', () => {
  const daten = beispiel(2027);
  daten['Your Activity'].Searches.SearchList.push({
    Date: '2027-12-01 12:00:00',
    SearchTerm: 'mia.beispiel lustig',
  });
  const { namen } = core.stats(core.fromJSON(daten), 2027);
  assert.ok(namen.includes('mia.beispiel'));
  assert.ok(!namen.includes('katzen.tv'));
});
