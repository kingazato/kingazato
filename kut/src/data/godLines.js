import { GOD_IDS, PANTHEON } from './gods.js';
import { CHOOSE, FEUDS, FEUD_OF, RIVAL } from './rivals.js';

/**
 * Tanrıların sesli sözleri (V57.1). Ses dosyasındaki yer, sözün kendisinden çıkan anahtarla bulunur: yazı değişirse eski ses
 * çalmaz, yalnız yazı görünür. `spoken` sesi üreten araç (tools/ses) ile oyunun ortak listesidir.
 */
export const voiceKey = (id, text) => { let h = 0x811c9dc5; for (const ch of `${id}|${text}`) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };

/** Ant işitilince tanrının dediği. */
export const HEARD = { yigit: 'Kılıç işitti. Tuğlar tanık.', barbar: 'Ateş işitti. Tütün göğe gitti.', suikast: 'Gölgen işitti. O unutmaz.', saman: 'Gök işitti. Sözün artık yıldızların arasında.', ayca: 'Kuğular işitti. Sesin yumuşaktı.', demir: 'Demir işitti.' };
/** Altı tanrının ortak sözleri. */
export const COMMON = {
  cup: 'Kadehi al. Kımızın içine benden bir damla, senden bir damla.', blood: 'Kanın kanıma. Bundan sonra senin düşmanın benim, benim yasım senin.', bring: 'Ne getirdin?', which: 'Kılıcını ortaya koy. Hangi ant?',
  wait: 'Saçın daha taşın dibinde duruyor. Kurt kuş yesin, sonra yine getirirsin.', two: 'İki söz taşıyan üçüncüyü düşürür. Önce birini bitir.', undo: 'Yüzüme söyledin, buna bir şey demem. Ama söz hafifledi.', full: 'Kanın iki kişiye yeter. Üçüncüye su kalır, su da ant tutmaz.',
};
/** Menüde sorduğu kısa söz, gönül durumuna göre; söyleyecek yeni sözü yoksa dediği. */
export const ASK = { kanli: 'Söze gerek yok. Önce gönlümü al.', dusman: 'Ne istiyorsun?', yabanci: 'Ne istersin?', dost: 'Söyle, dinliyorum.', kandas: 'Söyle kandaşım.' };
export const LATER = 'Şimdilik sözümü söyledim. Git, bir iş gör, sonra gel.';
export const refuse = (none) => `${none}. Demirini yanından ayırma, yeter.`;
const own = (t) => t[0] !== '@'; // @ ile başlayanı kahraman söyler

/** [tanrı, öbek, söz] listesi: önce en çok duyulanlar. */
export function spoken() {
  const L = [], add = (f) => GOD_IDS.forEach((id) => { const D = PANTHEON[id]; f(D, (group, ...T) => T.flat(3).filter((t) => typeof t === 'string' && own(t)).forEach((t) => L.push([id, group, t])), id); });
  add((D, a) => { const S = D.sky; a('gok', S.fis, S.mid, S.cap2, S.end, S.again); });
  add((D, a) => a('selam', Object.values(D.hail)));
  add((D, a, id) => a('ant', HEARD[id], COMMON.cup, COMMON.blood));
  add((D, a) => a('soz', D.talks.map((t) => [t.lines, t.q])));
  add((D, a) => a('yanit', D.talks.map((t) => t.opts.map((o) => o[2]))));
  add((D, a) => a('ara', Object.values(D.aside)));
  add((D, a) => a('ortak', COMMON.bring, COMMON.which, COMMON.wait, COMMON.two, COMMON.undo, COMMON.full));
  add((D, a) => a('kisa', Object.values(ASK), LATER, Object.values(D.oaths).filter((o) => o.none).map((o) => refuse(o.none))));
  // V59: akın, düello, çağrı, dava ve barışma sözleri (data/rivals.js)
  add((D, a, id) => { const R = RIVAL[id]; a('cagri', R.call); a('duello', R.duel, R.mid, R.yield, R.proud); a('akin', R.come, R.routed, R.jeer); });
  add((D, a, id) => { const F = FEUDS[FEUD_OF[id]]; a('dava', F.say[id], F.cut[id], F.q, F.win[id], F.lose[id], F.make[id]); });
  add((D, a, id) => { const R = RIVAL[id], S = R.sorry; a('baris', R.tempt, R.hurt, CHOOSE, S.ask, S.q, S.opts.map((o) => o[2]), S.done); });
  const seen = new Set(); return L.filter(([id, , t]) => { const k = voiceKey(id, t); return !seen.has(k) && seen.add(k); });
}
