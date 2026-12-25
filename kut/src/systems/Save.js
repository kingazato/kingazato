import { repairSave, SAVE_VERSION } from './schema.js';

/**
 * Kayıt (V50): tarayıcı deposunda asıl kayıt + yaklaşık iki dakikada bir yenilenen yedek + "Yeni Oyun"dan
 * önceki kahramanların arşivi (en çok 6 kahraman). Kurallar:
 *  - Her yazma geri okunup doğrulanır; başarısız yazma başarılı sayılmaz, sebebi (dolu / kapalı) saklanır.
 *  - Birden çok anahtarı değiştiren işler (yeni oyun, geri yükleme, kod yükleme) ya hep ya hiçtir: biri
 *    yazılamazsa hepsi eski hâline döner. Bu yüzden hiçbir kahraman, kopyası doğrulanmadan silinmez.
 *  - Okunan kayıt şemadan geçer (schema.js): bozuk alan onarılır, ham hâli bir kenara konur.
 * Kayıt kodu ile kahraman başka telefona ya da oyunun yeni HTML dosyasına taşınabilir.
 */
const KEY = 'kut-bozkir-save-v1', BACK = 'kut-bozkir-yedek', FEATS = 'kut-feats', RAW = 'kut-bozkir-bozuk';
// İlk arşiv yeri V49 ve öncesiyle aynı anahtar: orada bekleyen kahraman görünmeye devam eder
const SLOTS = ['kut-bozkir-onceki', ...[2, 3, 4, 5, 6].map((n) => `kut-bozkir-onceki-${n}`)];
const BACKUP_EVERY = 120000;
let lastBackup = 0;
let newHero = false; // yeni kahramanın ilk kaydı: asıl kayıt ve yedek birlikte onun olur

/** Son yazmanın sonucu: ok, reason ('dolu' | 'kapali' | 'bozuk' | ''), at (son başarılı kayıt). */
export const saveState = { ok: true, reason: '', at: 0, fails: 0 };

// ------------------------------------------------------------------ depo
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const why = (e) => (e?.name === 'QuotaExceededError' || e?.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e?.code === 22 || e?.code === 1014 ? 'dolu' : 'kapali');
let lastErr = '';
/** Yazar ve geri okuyup karşılaştırır. */
function put(k, v) {
  try { localStorage.setItem(k, v); } catch (e) { lastErr = why(e); return false; }
  if (get(k) === v) return true;
  lastErr = 'kapali'; return false; // bazı gizli kipler yazmış gibi yapar
}
function del(k) { try { localStorage.removeItem(k); return get(k) === null; } catch (e) { lastErr = why(e); return false; } }
/** Yarım kalan değişikliği geri alır: önce yeni anahtarlar silinir, sonra küçülen, en son büyüyen değerler döner (hep sığar). */
function rollback(before) {
  for (const [k, old] of before) if (old === null) del(k);
  let left = before.filter(([k, old]) => old !== null && get(k) !== old);
  for (let i = 0; i < 4 && left.length; i++) left = left.filter(([k, old]) => !put(k, old));
}
/** Birkaç anahtarı birlikte değiştirir (null: sil). Biri olmazsa hepsini geri alır ve false döner. */
function commit(changes) {
  const list = changes.filter(([k, v]) => get(k) !== v), before = list.map(([k]) => [k, get(k)]);
  list.sort((a, b) => (a[1] !== null) - (b[1] !== null)); // önce silinecekler: yer açılır
  for (const [k, v] of list) {
    if (v === null ? del(k) : put(k, v)) continue;
    const reason = lastErr; rollback(before); lastErr = reason;
    return false;
  }
  return true;
}
/** Oyuncuya gösterilecek kısa sebep. */
export function saveReason(r = lastErr) {
  return r === 'dolu' ? 'Telefonun bu oyun için ayırdığı kayıt alanı dolu.' : r === 'arsiv' ? `Kahraman arşivi dolu (${SLOTS.length} kahraman).` : r === 'bozuk' ? 'Oyunun şu anki durumu tutarsız, son sağlam kayıt korundu.' : 'Tarayıcı kayda izin vermiyor (gizli sekme ya da site verisi kapalı olabilir).';
}

// ------------------------------------------------------------------ okuma
/** Kayıt kullanılabilir mi? (yarım yazılmış ya da bozuk kayıt ayıklanır) */
export function validSave(d) {
  const P = d?.player;
  return !!(P && typeof P === 'object' && d.quests && Number.isFinite(P.level) && P.level >= 1 && P.level < 1000);
}
const json = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const parse = (s) => { const d = json(s); return validSave(d) ? d : null; };
/** Omurgası kırık ama kahramanı duran kayıt: son çare olarak onarılır. */
const salvage = (s) => { const d = json(s), P = d?.player; return P && typeof P === 'object' && !Array.isArray(P) && (P.cls || P.trainFor || Array.isArray(P.inv)) ? d : null; };
/** Şu an yüklenecek ham kayıt: asıl, yedek, onarılabilir asıl, onarılabilir yedek. */
function current() {
  const a = get(KEY), b = get(BACK);
  for (const [raw, d, from] of [[a, parse(a), 'asil'], [b, parse(b), 'yedek'], [a, salvage(a), 'asil'], [b, salvage(b), 'yedek']]) if (d) return { raw, d, from };
  return null;
}
const repaired = (d) => { try { return repairSave(d); } catch (e) { console.warn('Kayıt onarılamadı', e); return validSave(d) ? { save: d, fixes: [] } : null; } };

export function hasSave() { return !!current(); }
/** Kaydı okur; asıl kayıt bozuksa yedeği döndürür (recovered: true). fixes: onarılan alanlar. */
export function loadSave() {
  const c = current(), r = c && repaired(c.d);
  if (!r) return null;
  const broken = get(KEY);
  if (r.fixes.length || (c.from === 'yedek' && broken)) put(RAW, c.from === 'yedek' && broken ? broken : c.raw); // ham hâli saklı kalsın (yer yoksa önemli değil)
  newHero = false;
  return { ...r.save, fixes: r.fixes, ...(c.from === 'yedek' ? { recovered: true } : {}) };
}

// ------------------------------------------------------------------ yazma
export function writeSave(data) {
  const done = (ok, reason = '') => { saveState.ok = ok; saveState.reason = reason; if (ok) { saveState.at = Date.now(); saveState.fails = 0; } else saveState.fails++; return ok; };
  if (!validSave(data)) return done(false, 'bozuk'); // bozuk durum sağlam kaydın üstüne yazılmaz
  let s; try { s = JSON.stringify({ ...data, v: SAVE_VERSION, at: Date.now() }); } catch { return done(false, 'bozuk'); }
  if (newHero) { // eski kahraman arşivde doğrulandı (bkz. beginHero): asıl kayıt ve yedek yeni kahramanın
    if (!commit([[KEY, s], [BACK, s]]) && !commit([[BACK, null], [KEY, s]])) return done(false, lastErr);
    newHero = false; lastBackup = Date.now(); return done(true);
  }
  const now = Date.now();
  if (now - lastBackup > BACKUP_EVERY) { const cur = get(KEY); if (parse(cur)) put(BACK, cur); lastBackup = now; } // yedek yazılamasa da asıl kayıt denenir
  if (put(KEY, s)) return done(true);
  // Yer yoksa: önce eski ham kopya, o da yetmezse yedek feda edilir (biri başarısızsa hepsi geri gelir)
  const reason = lastErr;
  if (reason === 'dolu' && (get(RAW) !== null || get(BACK) !== null) && (commit([[RAW, null], [KEY, s]]) || commit([[RAW, null], [BACK, null], [KEY, s]]))) return done(true);
  return done(false, reason);
}

// ------------------------------------------------------------------ arşiv
const worth = (d) => (d.player.level || 1) * 1e7 + (d.player.xp || 0);
const heroOf = (d) => ({ name: d.player.name || 'Alp', level: d.player.level, cls: d.player.cls });
/** Hiç oynanmamış kahraman: tecrübesi, eşyası, akçesi yok, ilk görevi almamış. Yalnız arşiv dolunca yer açar. */
const blank = (d) => { const P = d.player; return P.level === 1 && !P.xp && !P.gold && !P.inv?.length && !Object.keys(P.eq || {}).length && (!d.quests.q1 || d.quests.q1.status === 'available'); };
const strip = (raw) => { const d = json(raw); if (!d) return raw; delete d.at; delete d.v; return JSON.stringify(d); };
/** Arşivdeki yer: aynısı zaten varsa orası, sonra boş yer, sonra hiç oynanmamış kahramanın yeri. Yoksa null (dolu). */
function slotFor(raw) {
  const S = SLOTS.map((k) => ({ k, raw: get(k) })).map((s) => ({ ...s, d: parse(s.raw) }));
  return (S.find((s) => s.d && strip(s.raw) === strip(raw)) || S.find((s) => !s.d) || S.find((s) => blank(s.d)))?.k ?? null;
}
/** Şimdiki kahramanın arşivlenecek hâli (gerekirse onarılmış); kahraman yoksa null. */
function mine() {
  const c = current(); if (!c) return null;
  if (parse(c.raw)) return { raw: c.raw, d: c.d };
  const f = repaired(c.d); return f && { raw: JSON.stringify(f.save), d: f.save };
}
/** Şimdiki kahramanı arşive koyan değişiklik; kahraman yoksa boş liste, arşiv doluysa null. */
function archiving() {
  const m = mine(); if (!m) return [];
  const k = slotFor(m.raw); if (!k) { lastErr = 'arsiv'; return null; }
  return [[k, m.raw]];
}
/**
 * Yeni oyun: şimdiki kahraman (birinci seviyede olsa da) arşive konur ve doğrulanır. Asıl kayıt ve yedek
 * burada silinmez; yeni kahramanın ilk başarılı kaydı ikisinin yerini alır. Arşivlenemezse { ok: false, hero }.
 * force: oyuncu, eski kahramanın silineceğini görüp onayladı.
 */
export function beginHero(force = false) {
  const m = mine(), ch = force ? [] : archiving();
  if (m && !force && !(ch && commit(ch))) return { ok: false, hero: heroOf(m.d), reason: lastErr };
  newHero = true;
  return { ok: true };
}
/** Arşivdeki kahramanlar (en ilerlemişi başta). */
export function previousHeroes() {
  return SLOTS.map((k) => ({ slot: k, d: parse(get(k)) })).filter((s) => s.d).sort((a, b) => worth(b.d) - worth(a.d)).map((s) => ({ slot: s.slot, ...heroOf(s.d) }));
}
/** Oyuncunun onayıyla arşivden bir kahramanı siler. */
export const dropPrevious = (slot) => SLOTS.includes(slot) && del(slot);
/** Arşivdeki kahramanla şimdikini yer değiştirir. Olmazsa hiçbir kayıt değişmez. */
export function restorePrevious(slot = previousHeroes()[0]?.slot) {
  const old = slot && get(slot), m = mine();
  if (!parse(old)) return { ok: false, reason: 'bozuk' };
  const same = m && strip(m.raw) === strip(old), ch = [[slot, m && !same ? m.raw : null], [KEY, old]];
  // Yedek de geri gelen kahramanın olur; ikisine birden yer yoksa yalnız asıl kayıt
  if (!commit([...ch, [BACK, old]]) && !commit([...ch, [BACK, null]])) return { ok: false, reason: lastErr };
  newHero = false; lastBackup = Date.now();
  return { ok: true };
}

// ------------------------------------------------------------------ kayıt kodu
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
export function checksum(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
const pipe = async (u8, st) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(st)).arrayBuffer());

/** Şimdiki kaydı (ve ünleri) metin koduna çevirir. live: depoya yazılamıyorsa oyunun o anki durumu. */
export async function exportCode(live = null) {
  const save = (live && validSave(live) ? live : null) || current()?.d;
  if (!save) return null;
  const feats = json(get(FEATS));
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
  return { ...d, save: repairSave(d.save).save }; // dışarıdan gelen kod da şemadan geçer
}
/** Okunan kodu bu cihaza yazar; buradaki kahraman arşive kalkar, ünler birleştirilir. Olmazsa hiçbir şey değişmez. */
export function applyCode(d) {
  const s = JSON.stringify(d.save), ch = archiving();
  if (!ch) throw new Error(`${saveReason()} Önce arşivden bir kahraman sil.`);
  if (!commit([...ch, [KEY, s], [BACK, s]]) && !commit([...ch, [BACK, null], [KEY, s]])) throw new Error(`Kod yüklenemedi: ${saveReason()} Buradaki kahramanına dokunulmadı.`);
  newHero = false; lastBackup = Date.now();
  if (d.feats && typeof d.feats === 'object') {
    const me = json(get(FEATS)) || {};
    const stats = {}; for (const [k, v] of Object.entries(d.feats.stats || {})) if (Number.isFinite(v)) stats[k] = v;
    for (const [k, v] of Object.entries(me.stats || {})) stats[k] = Math.max(stats[k] || 0, v);
    put(FEATS, JSON.stringify({ ...d.feats, ...me, stats, got: [...new Set([...(Array.isArray(d.feats.got) ? d.feats.got : []), ...(me.got || [])])] }));
  }
}
