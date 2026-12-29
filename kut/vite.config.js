import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

/**
 * Müzik "x.ogg?kut" adıyla, modeller "x.glb?kut" adıyla içe alınır ve betik olarak gelir (ayrı ikili dosya gerekmez).
 *  - Olağan derleme: her model kendi parçasında; tarayıcı yalnız gerekeni indirir.
 *  - Tek dosya derlemesi (--mode tek): hepsi pakette, sıkıştırılmış; HTML yarı boyda kalır.
 */
const models = (single) => ({
  name: 'kut-models', enforce: 'pre',
  load(id) {
    if (id.endsWith('.ogg?kut')) return { code: `export default ${JSON.stringify('data:audio/ogg;base64,' + readFileSync(id.slice(0, -4)).toString('base64'))}`, map: null, moduleType: 'js' };
    if (id.endsWith('.kses?kut')) return { code: `export default ${JSON.stringify('data:application/octet-stream;base64,' + readFileSync(id.slice(0, -4)).toString('base64'))}`, map: null, moduleType: 'js' };
    if (!id.endsWith('.glb?kut')) return null;
    const raw = readFileSync(id.slice(0, -4));
    return { code: `export default ${JSON.stringify(single ? 'gz:' + gzipSync(raw, { level: 9 }).toString('base64') : 'data:model/gltf-binary;base64,' + raw.toString('base64'))}`, map: null, moduleType: 'js' };
  },
});

export default defineConfig(({ mode }) => {
  const single = mode === 'tek';
  return {
    base: './',
    plugins: [models(single)],
    assetsInclude: ['**/*.glb', '**/*.bin'],
    build: { outDir: single ? 'dist-tek' : 'dist', chunkSizeWarningLimit: 4000, modulePreload: false, rollupOptions: single ? { output: { inlineDynamicImports: true } } : {} },
  };
});
