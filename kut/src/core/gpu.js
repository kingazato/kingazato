/**
 * Bilgisayarın ekran kartını tanır: ilk açılışta hangi grafik seviyesiyle başlanacağını seçmek ve tarayıcıda ekran kartı
 * hızlandırması kapalıysa oyuncuya söylemek için. Yalnız cihazda okunur, hiçbir yere gönderilmez.
 */
export function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl', { powerPreference: 'high-performance' });
    if (!gl) return '';
    const x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return n;
  } catch { return ''; }
}
/** Ekran kartı yerine işlemcinin çizdiği tarayıcı (hızlandırma kapalı ya da sürücü eksik). */
export const isSoftware = (n) => /swiftshader|llvmpipe|softpipe|basic render|software/i.test(n);

/** Başlangıç seviyesi: güçlü ayrık kart Yüksek; tümleşik ya da eski kart Orta/Düşük. Oyun sırasında uyum ayrıca çalışır. */
export function pcLevel(n) {
  if (isSoftware(n) || /\bgma\b|hd graphics|uhd graphics|mali|adreno|geforce (gt|mx|[2-8]\d\dm?\b)|radeon (r[2-5]|hd)\b/i.test(n)) return 'low';
  if (/\brtx\b|gtx (9[6-9]|1[06]|[2-9]\d)\d|radeon (rx|pro)|intel.{0,12}arc|apple m\d|quadro/i.test(n)) return 'high';
  return 'mid'; // Iris, Vega, bilinmeyen
}
