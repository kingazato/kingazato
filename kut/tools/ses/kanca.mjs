import { registerHooks } from 'node:module';
registerHooks({ load(url, ctx, next) { return /\.(webp|png|glb|jpg|kses|mp3|ogg|css)(\?|$)/.test(url) ? { format: 'module', source: 'export default ""', shortCircuit: true } : next(url, ctx); }, resolve(s, c, n) { return n(s.replace(/\?kut.*$/, ''), c); } });
