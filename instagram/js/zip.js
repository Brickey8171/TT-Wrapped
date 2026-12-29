// Liest ZIP-Dateien stückweise direkt von der Platte. So müssen Fotos und Videos
// aus dem Export nie in den Arbeitsspeicher, auch nicht bei mehreren Gigabyte.
async function zipLesen(datei) {
  const teil = async (a, b) => new DataView(await datei.slice(a, b).arrayBuffer()),
    fehler = () => Object.assign(Error('zip'), { zip: true });
  const ab = Math.max(0, datei.size - 65557),
    ende = await teil(ab, datei.size);
  let p = ende.byteLength - 22;
  while (p >= 0 && ende.getUint32(p, true) != 0x06054b50) p--;
  if (p < 0) throw fehler();
  let anzahl = ende.getUint16(p + 10, true),
    groesse = ende.getUint32(p + 12, true),
    start = ende.getUint32(p + 16, true);
  if (start == 0xffffffff || anzahl == 0xffff || groesse == 0xffffffff) {
    // ZIP64 für Dateien über 4 GB
    if (p < 20 || ende.getUint32(p - 20, true) != 0x07064b50) throw fehler();
    const o = Number(ende.getBigUint64(p - 12, true)),
      z = await teil(o, o + 56);
    if (z.getUint32(0, true) != 0x06064b50) throw fehler();
    anzahl = Number(z.getBigUint64(32, true));
    groesse = Number(z.getBigUint64(40, true));
    start = Number(z.getBigUint64(48, true));
  }
  const v = await teil(start, start + groesse),
    text = new TextDecoder(),
    liste = [];
  for (let i = 0, q = 0; i < anzahl; i++) {
    if (v.getUint32(q, true) != 0x02014b50) throw fehler();
    const art = v.getUint16(q + 10, true),
      nl = v.getUint16(q + 28, true),
      xl = v.getUint16(q + 30, true),
      kl = v.getUint16(q + 32, true);
    let gepackt = v.getUint32(q + 20, true),
      voll = v.getUint32(q + 24, true),
      ort = v.getUint32(q + 42, true);
    const name = text.decode(new Uint8Array(v.buffer, v.byteOffset + q + 46, nl));
    for (let x = q + 46 + nl, e = x + xl; x + 4 <= e; x += 4 + v.getUint16(x + 2, true))
      if (v.getUint16(x, true) == 1) {
        let y = x + 4;
        const lang = () => ((y += 8), Number(v.getBigUint64(y - 8, true)));
        if (voll == 0xffffffff) voll = lang();
        if (gepackt == 0xffffffff) gepackt = lang();
        if (ort == 0xffffffff) ort = lang();
      }
    q += 46 + nl + xl + kl;
    if (name.endsWith('/')) continue;
    liste.push({
      name,
      read: async () => {
        const k = await teil(ort, ort + 30),
          a = ort + 30 + k.getUint16(26, true) + k.getUint16(28, true),
          roh = datei.slice(a, a + gepackt);
        if (art == 0) return roh.text();
        if (art != 8) throw fehler();
        return new Response(roh.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      },
    });
  }
  return liste;
}
if (typeof module != 'undefined') module.exports = { zipLesen };
