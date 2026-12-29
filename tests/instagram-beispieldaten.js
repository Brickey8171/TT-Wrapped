// Erzeugt einen erfundenen Instagram-Export. Echte Daten gehören nicht ins Repo.
function zufall(start) {
  let s = start;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
// Instagram kodiert Umlaute und Emojis doppelt
const kaputt = (t) => String.fromCharCode(...new TextEncoder().encode(t));
const ACC = [
  'katzen.tv',
  'brot.und.zeit',
  'berg.blick',
  'nudel.haus',
  'ziegel.liebe',
  'mia.beispiel',
  'tom.muster',
  'wien.von.oben',
  'pflanzen.papa',
  'alte.kameras',
];

// neu: Aufbau seit Ende 2025, deutsch: Beschriftungen auf Deutsch
function beispiel(jahr, { neu = false, deutsch = false } = {}) {
  const z = zufall(7),
    sek = (m, t, h, min = 0, s = 0) => Date.UTC(jahr, m, t, h, min, s) / 1000,
    dateien = {},
    A = 'your_instagram_activity/',
    C = 'connections/followers_and_following/';
  const like = (t, u, i) =>
    neu
      ? {
          timestamp: t,
          media: [],
          label_values: [
            {
              label: 'URL',
              value: `https://www.instagram.com/p/B${i}/`,
              href: `https://www.instagram.com/p/B${i}/`,
            },
            {
              title: 'Hashtags',
              dict: ['katzen', 'berge', 'fyp', 'wien', 'nudeln', 'kamera', 'brot']
                .filter((_, k) => (i * (k + 3)) % 5 < 2)
                .map((value) => ({ dict: [{ label: 'Name', value }], title: '' })),
            },
            {
              title: 'Owner',
              dict: [
                {
                  dict: [
                    { label: 'URL', value: '' },
                    { label: 'Name', value: 'Bei Spiel' },
                    { label: deutsch ? 'Benutzername' : 'Username', value: u },
                  ],
                },
              ],
            },
          ],
          fbid: String(i),
        }
      : {
          title: u,
          string_list_data: [
            { href: `https://www.instagram.com/p/B${i}/`, value: kaputt('👍'), timestamp: t },
          ],
        };
  const likes = [];
  for (let y = 0; y < 2; y++)
    for (let d = 0; d < 350; d++) {
      const n = Math.floor(z() ** 2 * (y ? 14 : 18)) + (d == 200 && !y ? 40 : 0);
      for (let i = 0; i < n; i++)
        likes.push(
          like(
            Date.UTC(
              jahr - y,
              0,
              1 + d,
              d == 200 ? 19 : 8 + Math.floor(z() ** 0.6 * 14),
              d == 200 ? i % 9 : Math.floor(z() * 60),
              i,
            ) / 1000,
            ACC[Math.floor(z() ** 2 * 10)],
            likes.length,
          ),
        );
    }
  dateien[A + 'likes/liked_posts.json'] = neu ? likes : { likes_media_likes: likes };
  dateien[A + 'likes/liked_comments.json'] = {
    likes_comment_likes: Array.from({ length: 180 }, (_, i) => ({
      title: ACC[i % 10],
      string_list_data: [{ value: 'x', timestamp: sek(i % 11, 1 + (i % 27), 12) }],
    })),
  };
  dateien[A + 'story_interactions/story_likes.json'] = {
    story_activities_story_likes: Array.from({ length: 214 }, (_, i) => ({
      title: i % 3 ? 'mia.beispiel' : ACC[i % 10],
      string_list_data: [{ timestamp: sek(i % 11, 1 + (i % 28), 18, i % 60) }],
    })),
  };
  dateien[A + 'story_interactions/polls.json'] = {
    story_activities_polls: Array.from({ length: 23 }, (_, i) => ({
      title: ACC[i % 10],
      string_list_data: [{ value: 'Ja', timestamp: sek(i % 11, 9, 9) }],
    })),
  };
  const K = [
      'So schön 😍',
      'Wo ist das?',
      'Das Licht ist unglaublich, ich muss da unbedingt auch einmal hin 🌄',
      'Haha 😂',
      'Grüße aus Wien',
      'Süß 🐱',
    ],
    [kk, ko, kz] = deutsch ? ['Kommentar', 'Medieninhaber', 'Zeit'] : ['Comment', 'Media Owner', 'Time'];
  dateien[A + 'comments/post_comments_1.json'] = Array.from({ length: 58 }, (_, i) => ({
    media_list_data: [{ uri: '' }],
    string_map_data: {
      [kk]: { value: kaputt(K[i % 6]) },
      [ko]: { value: ACC[(i * i) % 4] },
      [kz]: { timestamp: sek(i % 11, 1 + (i % 25), 15) },
    },
  }));
  dateien[A + 'saved/saved_posts.json'] = {
    saved_saved_media: Array.from({ length: 96 }, (_, i) => ({
      title: ACC[i % 3 ? 3 : i % 10],
      string_map_data: {
        [deutsch ? 'Gespeichert am' : 'Saved on']: {
          href: `https://www.instagram.com/p/S${i}/`,
          timestamp: sek(i % 11, 1 + (i % 28), 20),
        },
      },
    })),
  };
  dateien[C + 'followers_1.json'] = Array.from({ length: 240 }, (_, i) => ({
    title: '',
    media_list_data: [],
    string_list_data: [
      {
        href: `https://www.instagram.com/${i < 6 ? ACC[i] : 'fan' + i}`,
        value: i < 6 ? ACC[i] : `fan${i}`,
        timestamp:
          i < 170 ? sek(-14 - (i % 20), 3, 10) : sek(i % 9 ? i % 11 : 6, i % 9 ? 1 + (i % 26) : 12, 11),
      },
    ],
  }));
  dateien[C + 'following.json'] = {
    relationships_following: ACC.concat(Array.from({ length: 60 }, (_, i) => `fan${i + 20}`)).map((u, i) => ({
      title: neu ? u : '',
      string_list_data: [
        {
          href: `https://www.instagram.com/${neu ? '_u/' : ''}${u}`,
          ...(neu ? {} : { value: u }),
          timestamp: Date.UTC(jahr - 6 + Math.floor(i / 12), i % 12, 5) / 1000,
        },
      ],
    })),
  };
  const chat = (ordner, titel, leute, n, dicht) => {
    const m = [];
    let t = sek(1, 3, 17) * 1000;
    for (let i = 0; i < n; i++) {
      t += (i % 6 ? 1 + z() * 14 : dicht * 60 * (0.6 + z())) * 6e4;
      const e = { sender_name: kaputt(leute[Math.floor(z() * leute.length)]), timestamp_ms: Math.floor(t) };
      if (i % 9 == 4) e.share = { link: `https://www.instagram.com/reel/R${i}/` };
      else if (i % 41 == 7) e.audio_files = [{ uri: 'a.mp4' }];
      else if (i % 67 == 5) Object.assign(e, { content: 'Audio call', call_duration: 900 });
      else
        e.content = kaputt(['Hallo 😂', 'Ja klar ❤️', 'Bis später', 'schau mal 😂😂', 'Größe?', '🔥'][i % 6]);
      if (t < Date.UTC(jahr, 11, 20)) m.unshift(e);
    }
    dateien[`${A}messages/inbox/${ordner}/message_1.json`] = {
      participants: leute.map((name) => ({ name: kaputt(name) })),
      messages: m,
      title: kaputt(titel),
      thread_path: `inbox/${ordner}`,
    };
  };
  chat('mia_1', 'Mia Müller', ['Mia Müller', 'Alex'], 1500, 28);
  chat('tom_2', 'Tom', ['Tom', 'Alex'], 420, 90);
  chat('oma_3', 'Oma Grete', ['Oma Grete', 'Alex'], 160, 150);
  chat('gruppe_4', 'Ziegelfreunde', ['Mia Müller', 'Tom', 'Alex'], 640, 40);
  const bild = (i) => ({
    uri: `media/${i}.jpg`,
    creation_timestamp: sek((i * 3) % 11, 1 + (i % 27), 17),
    title: '',
  });
  dateien[A + 'media/posts_1.json'] = Array.from({ length: 19 }, (_, i) => ({
    media: Array.from({ length: 1 + (i % 4) }, () => bild(i)),
  }));
  dateien[A + 'media/reels.json'] = {
    ig_reels_media: Array.from({ length: 7 }, (_, i) => ({ media: [bild(i + 30)] })),
  };
  dateien[A + 'media/stories.json'] = { ig_stories: Array.from({ length: 83 }, (_, i) => bild(i + 50)) };
  dateien['logged_information/recent_searches/word_or_phrase_searches.json'] = {
    searches_keyword: [
      'katzen auf mauern',
      'rezepte nudeln',
      'alte kameras',
      'wien cafe',
      'katzen auf mauern',
      'nach tom.muster suchen',
    ].map((t, i) => ({
      string_map_data: {
        [deutsch ? 'Suche' : 'Search']: { value: t },
        [kz]: { timestamp: sek(9, 1 + i, 21) },
      },
    })),
  };
  dateien['personal_information/personal_information/personal_information.json'] = {
    profile_user: [
      {
        string_map_data: {
          [deutsch ? 'Benutzername' : 'Username']: { value: 'alex.beispiel' },
          Name: { value: 'Alex' },
        },
      },
    ],
  };
  const ges = (n, k) =>
    Array.from({ length: n }, (_, i) => ({
      string_map_data: {
        [deutsch ? 'Autor' : 'Author']: { value: ACC[(i * k) % 10] },
        [kz]: { timestamp: sek(11, 1 + (i % 14), 12, i % 60) },
      },
    }));
  dateien['ads_information/ads_and_topics/posts_viewed.json'] = {
    impressions_history_posts_seen: ges(310, 1),
  };
  dateien['ads_information/ads_and_topics/videos_watched.json'] = {
    impressions_history_videos_watched: ges(420, 3),
  };
  dateien['ads_information/ads_and_topics/ads_viewed.json'] = { impressions_history_ads_seen: ges(268, 7) };
  return dateien;
}
module.exports = { beispiel };
