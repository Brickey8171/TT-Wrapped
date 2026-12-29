// Gemeinsam für TikTok und Instagram: Umschalter, Weg zum Hauptmenü und das Merken der Auswertung.
// Die Auswertung liegt nur im Sitzungsspeicher dieses Fensters, damit man zwischen
// beiden wechseln kann. Der Browser löscht sie, wenn das Fenster geschlossen wird.
function gemeinsam(app) {
  const name = 'wrapped-' + app;
  return {
    umschalter: () =>
      `<nav class="wechsel" aria-label="TikTok / Instagram"><a class="haus" href="../" aria-label="${document.documentElement.lang == 'en' ? 'Main menu' : 'Hauptmenü'}"><svg viewBox="0 0 24 24" width="23" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></a>${[
        ['tiktok', 'TikTok', '../tiktok/'],
        ['instagram', 'Instagram', '../instagram/'],
      ]
        .map(([k, t, url]) => (k == app ? `<b aria-current="page">${t}</b>` : `<a href="${url}">${t}</a>`))
        .join('')}</nav>`,
    merken(jahr, jahre) {
      try {
        sessionStorage.setItem(name, JSON.stringify({ jahr, jahre }));
      } catch {}
    },
    holen() {
      try {
        const d = JSON.parse(sessionStorage.getItem(name));
        return d?.jahre?.[d.jahr] ? d : null;
      } catch {
        return null;
      }
    },
    vergessen() {
      try {
        sessionStorage.removeItem(name);
      } catch {}
    },
  };
}
