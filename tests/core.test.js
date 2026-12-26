const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/core.js');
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
