// Gemeinsam für TikTok und Instagram: der Umschalter und das Merken der Auswertung.
// Die Auswertung liegt nur im Sitzungsspeicher dieses Fensters, damit man zwischen
// beiden wechseln kann. Der Browser löscht sie, wenn das Fenster geschlossen wird.
function gemeinsam(app) {
  const wurzel = app == 'tiktok' ? './' : '../',
    name = 'wrapped-' + app;
  return {
    umschalter: () =>
      `<nav class="wechsel" aria-label="TikTok / Instagram">${[
        ['tiktok', 'TikTok', wurzel],
        ['instagram', 'Instagram', wurzel + 'instagram/'],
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
