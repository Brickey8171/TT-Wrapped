// Erzeugt einen erfundenen TikTok-Export. Echte Daten gehören nicht ins Repo.
function zufall(start) {
  let s = start;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function beispiel(jahr) {
  const z = zufall(42);
  const zwei = (n) => String(n).padStart(2, '0');
  const text = (d) => d.toISOString().slice(0, 19).replace('T', ' ');
  const link = (d, alter) => {
    const id = (BigInt(Math.floor(d.getTime() / 1000 - alter)) << 32n) + BigInt(Math.floor(z() * 1e6));
    return `https://www.tiktokv.com/share/video/${id}/`;
  };
  const videos = [];
  for (let tag = 0; tag < 340; tag++) {
    const anzahl = Math.floor(15 + z() * 70 + (tag % 31 === 9 ? 160 : 0));
    for (let i = 0; i < anzahl; i++) {
      const stunde = z() < 0.55 ? 16 + Math.floor(z() * 6) : 6 + Math.floor(z() * 15);
      const d = new Date(Date.UTC(jahr, 0, 1 + tag, stunde, Math.floor(z() * 60), Math.floor(z() * 60)));
      videos.push({ Date: text(d), Link: link(d, 60 + z() ** 6 * 9e7) });
    }
  }
  const liebling = videos[4000].Link;
  for (let i = 0; i < 17; i++)
    videos.push({ Date: `${jahr}-05-${zwei(12 + (i % 3))} 18:${zwei(10 + i)}:00`, Link: liebling });
  videos.sort((a, b) => (a.Date < b.Date ? -1 : 1));

  const kommentare = [
    'so gut 🔥🔥',
    'haha 😂',
    'wie süß 🐶',
    'das Ende 🔥',
    'schöne Farben',
    '🔥',
    'nochmal bitte 😂',
    'welches Lied ist das?',
  ];
  const suchen = [
    'warum schnurren katzen',
    'warum schnurren katzen',
    'pizza ohne ofen backen',
    'größte ziegelmauer der welt',
    'nudeln',
    'wie faltet man ein spannbettlaken',
  ];
  const chat = [];
  for (let i = 0; i < 260; i++) {
    const d = new Date(Date.UTC(jahr, 2, 1 + Math.floor(i / 2), 17, i % 60));
    chat.push({ Date: text(d), From: i % 5 < 3 ? 'ziegelfan' : 'mia.beispiel', Content: link(d, 9000) });
  }
  return {
    'Profile And Settings': {
      'Profile Info': { ProfileMap: { userName: 'ziegelfan', displayName: 'Alex' } },
    },
    'Your Activity': {
      'Watch History': { VideoList: videos },
      Searches: {
        SearchList: suchen.map((t, i) => ({ Date: `${jahr}-0${i + 1}-14 12:00:00`, SearchTerm: t })),
      },
      Purchases: {
        SendGifts: {
          SendGifts: [{ Date: `${jahr}-06-03 18:00:00`, GiftAmount: '100', UserName: 'live.beispiel' }],
        },
      },
    },
    'Likes and Favorites': {
      'Like List': { ItemFavoriteList: videos.slice(0, 300).map((v) => ({ date: v.Date, link: v.Link })) },
      'Favorite Videos': { FavoriteVideoList: videos.slice(0, 40) },
    },
    Comment: {
      Comments: {
        CommentsList: kommentare.map((c, i) => ({ date: `${jahr}-0${i + 1}-20 15:00:00`, comment: c })),
      },
    },
    'Direct Message': { 'Direct Messages': { ChatHistory: { 'Chat History with mia.beispiel:': chat } } },
  };
}

// Dieselben Daten als TXT-Dateien, wahlweise mit deutschen Namen und Beschriftungen
function alsText(j, deutsch) {
  const w = deutsch
    ? {
        datum: 'Datum',
        suche: 'Suchbegriff',
        kommentar: 'Kommentar',
        name: 'Benutzername',
        nick: 'Spitzname',
        dateien: [
          'Wiedergabeverlauf',
          'Suchanfragen',
          'Like-Liste',
          'Favorisierte Videos',
          'Kommentare',
          'Direktnachrichten',
          'Käufe',
          'Profilinformationen',
        ],
      }
    : {
        datum: 'Date',
        suche: 'Search Term',
        kommentar: 'Comment',
        name: 'Username',
        nick: 'Nickname',
        dateien: [
          'Watch History',
          'Searches',
          'Like List',
          'Favorite Videos',
          'Comments',
          'Direct Messages',
          'Purchases',
          'Profile Information',
        ],
      };
  const a = j['Your Activity'];
  const l = j['Likes and Favorites'];
  const block = (d, ...zeilen) => [`${w.datum}: ${d} UTC`, ...zeilen].join('\n');
  const inhalt = [
    a['Watch History'].VideoList.map((v) => block(v.Date, `Link: ${v.Link}`)),
    a.Searches.SearchList.map((s) => block(s.Date, `${w.suche}: ${s.SearchTerm}`)),
    l['Like List'].ItemFavoriteList.map((v) => block(v.date, `Link: ${v.link}`)),
    l['Favorite Videos'].FavoriteVideoList.map((v) => block(v.Date, `Link: ${v.Link}`)),
    j.Comment.Comments.CommentsList.map((c) =>
      block(c.date, `${w.kommentar}: ${c.comment}`, 'Sticker: N/A', 'Link: N/A'),
    ),
    [
      `>>> Chat History with mia.beispiel::\n\n${j['Direct Message']['Direct Messages'].ChatHistory['Chat History with mia.beispiel:'].map((m) => `${m.Date} UTC ${m.From}: ${m.Content}`).join('\n')}`,
    ],
    a.Purchases.SendGifts.SendGifts.map((g) =>
      block(g.Date, `Gift Amount: ${g.GiftAmount}`, `${w.name}: ${g.UserName}`),
    ),
    [`${w.name}: ziegelfan\n${w.nick}: Alex`],
  ];
  return inhalt.map((t, i) => ({ name: `TikTok/${w.dateien[i]}.txt`, text: `${t.join('\n\n')}\n\n` }));
}

module.exports = { beispiel, alsText };
