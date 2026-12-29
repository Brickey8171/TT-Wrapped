const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../instagram/js/core.js');
const { beispiel } = require('./instagram-beispieldaten.js');
const lies = (d) =>
  core.lesen(
    Object.entries(d)
      .map(([n, json]) => ({ art: core.artVon(n), json }))
      .filter((f) => f.art),
  );

for (const jahr of [2024, 2027, 2031]) {
  const s = core.stats(lies(beispiel(jahr)), jahr);
  test(`${jahr}: Grundzahlen stimmen`, () => {
    assert.deepEqual(core.years(lies(beispiel(jahr))), [jahr, jahr - 1]);
    assert.equal(s.name, 'Alex');
    assert.equal(s.likes.comment, 180);
    assert.equal(s.likes.story, 214);
    assert.equal(s.saved, 96);
    assert.equal(s.posts.post, 19);
    assert.equal(s.posts.reel, 7);
    assert.equal(s.posts.story, 83);
    assert.equal(s.rausch.n >= 40, true);
    assert.equal(s.seen.ad, 268);
  });
  test(`${jahr}: Umlaute und Emojis werden repariert`, () => {
    assert.equal(s.friend.h, 'Mia Müller');
    assert.equal(s.dm.gruppe[0], 'Ziegelfreunde');
    assert.equal(s.emoji.top[0][0], '😂');
    assert.match(s.comments.quote, /🌄$/);
  });
  test(`${jahr}: neuer Aufbau und deutsche Beschriftung ergeben dasselbe`, () => {
    for (const art of [{ neu: true }, { deutsch: true }, { neu: true, deutsch: true }]) {
      const { tags, ...rest } = core.stats(lies(beispiel(jahr, art)), jahr);
      assert.deepEqual(rest, s);
      assert.equal(!!tags, !!art.neu);
      assert.ok(!tags?.some((e) => e[0] == 'fyp'));
    }
  });
}
test('Folgt nicht zurück', () => {
  const s = core.stats(lies(beispiel(2027)), 2027);
  assert.equal(s.zurueck.von, 70);
  assert.equal(s.zurueck.n, 4);
  assert.ok(s.zurueck.list.includes('alte.kameras'));
});
test('Einzelne Dateien ohne Ordner werden erkannt', () => {
  assert.equal(core.artOhneOrdner('liked_posts.json'), 'likes');
  assert.equal(core.artOhneOrdner('followers_1.json'), 'followers');
  assert.equal(core.artVon('your_instagram_activity/threads/liked_threads.json'), undefined);
});
test('Leere und fehlende Listen stören nicht', () => {
  const d = beispiel(2027);
  for (const k of Object.keys(d)) if (!/liked_posts/.test(k)) delete d[k];
  const s = core.stats(lies(d), 2027);
  assert.ok(s.likes.post > 100);
  assert.equal(s.dm, undefined);
});

test('Ein echtes Gespräch schlägt einen einseitigen Chat', () => {
  const d = beispiel(2027);
  const nachrichten = Array.from({ length: 3000 }, (_, i) => ({
    sender_name: 'Werbebot',
    timestamp_ms: Date.UTC(2027, 3, 1, 0, i),
    content: 'Hallo',
  }));
  d['your_instagram_activity/messages/inbox/bot_9/message_1.json'] = {
    participants: [{ name: 'Werbebot' }, { name: 'Alex' }],
    messages: nachrichten,
    title: 'Werbebot',
    thread_path: 'inbox/bot_9',
  };
  assert.equal(core.stats(lies(d), 2027).friend.h, 'Mia Müller');
});
