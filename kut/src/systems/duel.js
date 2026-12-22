import { checksum } from './Save.js';

/**
 * Meydan okuma: Er Meydanı'nın dalgaları bir tohum sayısından türetilir. Aynı tohum herkese aynı
 * dalgaları verir; kod tohumu ve geçilecek puanı taşır. Günün Meydanı'nın tohumu tarihtir.
 */
export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const daySeed = () => parseInt(checksum('kut-meydan-' + dayKey()), 36) >>> 0;

/** Puan: her düşman, her dalga, çabukluk ve yara almadan geçme sayılır. */
export const killScore = (wave, boss) => (boss ? 150 : 10) + 4 * wave;
export const waveScore = (wave, sec, clean) => 40 * wave + Math.max(0, Math.round((45 - sec) * 2)) + (clean ? 30 + 5 * wave : 0);

const enc = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

export function makeDuel({ seed, score, wave, name, level }) {
  const s = enc([seed.toString(36), score, wave, level, name].join('|'));
  return `MEYDAN-${s}-${checksum(s).slice(0, 4)}`;
}
export function readDuel(code) {
  const m = String(code).match(/MEYDAN-([\w-]+)-([0-9a-z]{1,4})(?![\w-])/);
  if (!m || checksum(m[1]).slice(0, 4) !== m[2]) return null;
  const [seed, score, wave, level, ...name] = dec(m[1]).split('|');
  const d = { seed: parseInt(seed, 36), score: +score, wave: +wave, level: +level, name: name.join('|').slice(0, 14) || 'Bir alp' };
  return Number.isFinite(d.seed) && Number.isFinite(d.score) ? d : null;
}
