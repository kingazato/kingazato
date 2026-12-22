/**
 * Kayıt: tarayıcı deposunda asıl kayıt + yaklaşık iki dakikada bir yenilenen yedek + "Yeni Oyun"dan önceki
 * kahramanın arşivi. Asıl kayıt bozulursa yedekten açılır. Kayıt kodu ile kahraman başka telefona,
 * bilgisayara ya da oyunun yeni HTML dosyasına taşınabilir.
 */
const KEY = 'kut-bozkir-save-v1', BACK = 'kut-bozkir-yedek', OLD = 'kut-bozkir-onceki', FEATS = 'kut-feats';
const BACKUP_EVERY = 120000;
let lastBackup = 0;

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };

/** Kayıt kullanılabilir mi? (yarım yazılmış ya da bozuk kayıt ayıklanır) */
export function validSave(d) {
  const P = d?.player;
  return !!(P && typeof P === 'object' && d.quests && Number.isFinite(P.level) && P.level >= 1 && P.level < 1000);
}
const parse = (s) => { try { const d = JSON.parse(s); return validSave(d) ? d : null; } catch { return null; } };

export function hasSave() { return !!(parse(get(KEY)) || parse(get(BACK))); }
/** Kaydı okur; asıl kayıt bozuksa yedeği döndürür (recovered: true). */
export function loadSave() {
  const d = parse(get(KEY));
  if (d) return d;
  const b = parse(get(BACK));
  return b ? { ...b, recovered: true } : null;
}
export function writeSave(data) {
  if (!validSave(data)) return false; // bozuk durum sağlam kaydın üstüne yazılmaz
  const now = Date.now();
  if (now - lastBackup > BACKUP_EVERY) { const cur = get(KEY); if (parse(cur)) set(BACK, cur); lastBackup = now; }
  return set(KEY, JSON.stringify(data));
}
/** Yeni oyun başlarken: eski kahraman arşive kalkar. */
export function clearSave() {
  const cur = get(KEY);
  if ((parse(cur)?.player.level || 0) > 1) set(OLD, cur);
  try { localStorage.removeItem(KEY); localStorage.removeItem(BACK); } catch { /* yok say */ }
}
export function previousHero() { const d = parse(get(OLD)); return d && { name: d.player.name, level: d.player.level }; }
/** Arşivdeki kahramanla şimdikini yer değiştirir. */
export function restorePrevious() {
  const old = get(OLD), cur = get(KEY);
  if (!parse(old)) return false;
  set(KEY, old);
  if (parse(cur)) set(OLD, cur); else try { localStorage.removeItem(OLD); } catch { /* yok say */ }
  return true;
}

// ------------------------------------------------------------------ kayıt kodu
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export function checksum(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
const pipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());

/** Şimdiki kaydı (ve ünleri) metin koduna çevirir. */
export async function exportCode() {
  const save = parse(get(KEY)) || parse(get(BACK));
  if (!save) return null;
  let feats = null; try { feats = JSON.parse(get(FEATS)); } catch { /* yok */ }
  const raw = new TextEncoder().encode(JSON.stringify({ save, feats }));
  let kind = 'Z', body = raw;
  try { body = await pipe(raw, new CompressionStream('deflate-raw')); } catch { kind = 'D'; }
  const s = b64(body);
  return `KUT${kind}.${checksum(s)}.${s}`;
}
/** Kodu okur; geçersizse sebebini anlatan hata atar. */
export async function readCode(code) {
  const m = String(code).replace(/\s+/g, '').match(/KUT([ZD])\.([0-9a-z]+)\.([\w-]+)/);
  if (!m) throw new Error('Bu bir Kut kayıt koduna benzemiyor.');
  if (checksum(m[3]) !== m[2]) throw new Error('Kod eksik ya da değişmiş. Tamamını kopyaladığından emin ol.');
  let u8 = unb64(m[3]);
  if (m[1] === 'Z') u8 = await pipe(u8, new DecompressionStream('deflate-raw'));
  const d = JSON.parse(new TextDecoder().decode(u8));
  if (!validSave(d.save)) throw new Error('Kodun içindeki kayıt okunamadı.');
  return d;
}
/** Okunan kodu bu cihaza yazar; buradaki kahraman arşive kalkar, ünler birleştirilir. */
export function applyCode(d) {
  const cur = get(KEY);
  if (parse(cur)) set(OLD, cur);
  if (!set(KEY, JSON.stringify(d.save))) throw new Error('Tarayıcı kayda izin vermiyor (gizli sekme olabilir).');
  if (d.feats) {
    let me = {}; try { me = JSON.parse(get(FEATS)) || {}; } catch { /* yok */ }
    const stats = { ...(d.feats.stats || {}) };
    for (const [k, v] of Object.entries(me.stats || {})) stats[k] = Math.max(stats[k] || 0, v);
    set(FEATS, JSON.stringify({ ...d.feats, ...me, stats, got: [...new Set([...(d.feats.got || []), ...(me.got || [])])] }));
  }
}
