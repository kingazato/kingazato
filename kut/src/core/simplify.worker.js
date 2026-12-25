import { S, simplify } from './simplify.js';

// Ayrı iş parçacığı: sadeleştirme oyunun karelerini bekletmez.
self.onmessage = async ({ data }) => {
  try { await S.ready; const ix = simplify(data); self.postMessage({ id: data.id, ix }, ix ? [ix.buffer] : []); }
  catch (e) { self.postMessage({ id: data.id, ix: null, err: String(e) }); }
};
S.ready.then(() => self.postMessage({ ready: true }), () => self.postMessage({ ready: false }));
