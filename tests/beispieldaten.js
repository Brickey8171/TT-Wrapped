// Erzeugt einen erfundenen TikTok-Export. Echte Daten gehören nicht ins Repo.
function zufall(start) {
  let s = start;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function beispiel(jahr, streamer = false) {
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
  const extra = streamer ? eigeneLives(jahr, z, text) : {};
  return {
    ...extra,
    'Profile And Settings': {
      Following: {
        Following: [
          'ziegel.freund',
          'katzen.tv',
          'mia.beispiel',
          'brot.und.zeit',
          'berg.blick',
          'nudel.haus',
        ].map((u, i) => ({
          Date: `${jahr - 4 + i}-03-0${i + 1} 10:00:00`,
          UserName: u,
        })),
      },
      Follower: {
        FansList: streamer
          ? Array.from({ length: 214 }, (_, i) => ({
              Date: `${jahr}-${zwei(1 + (i % 7 ? i % 11 : 6))}-${zwei(1 + (i % 7 ? (i * 3) % 27 : 15))} 1${i % 9}:00:00`,
              UserName: `fan${i}`,
            }))
          : [],
      },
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

// So legt TikTok eigene LIVEs und Beiträge im JSON ab
function eigeneLives(jahr, z, text) {
  const titel = ['Wir bauen eine Mauer', 'Fragerunde', 'Katzen & Kekse', 'Spieleabend'];
  const GoLiveList = Array.from({ length: 24 }, (_, i) => {
    const a = new Date(Date.UTC(jahr, Math.floor(i / 2), 4 + ((i * 5) % 22), i % 5 ? 18 : 9, 5));
    const min = 45 + Math.floor(z() * 180);
    return {
      LiveStartTime: text(a),
      LiveEndTime: text(new Date(a.getTime() + min * 6e4)),
      LiveDuration: `${min} mins`,
      RoomId: String(7e18 + i),
      RoomTitle: titel[i % 4],
      TotalView: String(Math.floor(120 + z() ** 3 * 9000)),
      TotalLike: String(Math.floor(400 + z() * 6000)),
      TotalGifter: String(Math.floor(z() * 14)),
      TotalEarning: '0',
      MutedList: null,
    };
  });
  const VideoList = Array.from({ length: 31 }, (_, i) => ({
    Date: `${jahr}-${String(1 + (i % 11)).padStart(2, '0')}-15 12:00:00`,
    Link: `https://www.tiktokv.com/share/video/${(BigInt(Date.UTC(jahr, i % 11, 15) / 1000) << 32n) + BigInt(i)}/`,
    Likes: String(Math.floor(z() ** 4 * 5000)),
  }));
  const WatchLiveMap = Object.fromEntries(
    Array.from({ length: 22 }, (_, i) => [
      String(i),
      {
        WatchTime: `${jahr}-${String(1 + (i % 11)).padStart(2, '0')}-08 19:${10 + i}:00`,
        Comments: null,
        Questions: null,
      },
    ]),
  );
  return {
    'Tiktok Live': { 'Watch Live History': { WatchLiveMap }, 'Go Live History': { GoLiveList } },
    Post: { 'Recently Deleted Posts': { PostList: null }, Posts: { VideoList } },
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
          'Folge ich',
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
          'Following',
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
    j['Profile And Settings'].Following.Following.map((f) => block(f.Date, `${w.name}: ${f.UserName}`)),
  ];
  return inhalt.map((t, i) => ({ name: `TikTok/${w.dateien[i]}.txt`, text: `${t.join('\n\n')}\n\n` }));
}

module.exports = { beispiel, alsText };
