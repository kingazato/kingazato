import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
// Oyunun kaynağını tarayıcısız okumak için: resim, model ve ses dosyaları boş gelir, import.meta.glob boş liste döner
registerHooks({
  load(url, ctx, next) {
    if (/\.(webp|png|glb|jpg|kses|mp3|ogg|css|wasm)(\?|$)/.test(url)) return { format: 'module', source: 'export default ""', shortCircuit: true };
    if (url.startsWith('file:') && url.includes('/src/') && /\.js$/.test(url)) { const s = fs.readFileSync(fileURLToPath(url), 'utf8'); if (s.includes('import.meta.glob')) return { format: 'module', source: s.replaceAll('import.meta.glob(', '(() => ({}))('), shortCircuit: true }; }
    return next(url, ctx);
  },
  resolve(s, c, n) { return n(s.replace(/\?kut.*$/, ''), c); },
});
