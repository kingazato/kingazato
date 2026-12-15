import { tr, type I18nKey } from './tr';
import { en } from './en';
import type { Lang } from '../game/GameState';

const DICTS: Record<Lang, Record<string, string>> = { tr, en };
let current: Lang = 'tr';

export function setLang(l: Lang): void {
  current = DICTS[l] ? l : 'tr';
  document.documentElement.lang = current;
}
export function getLang(): Lang {
  return current;
}

/** Çeviri: t('err.locked', { level: 3 }) */
export function t(key: I18nKey | string, params?: Record<string, string | number>): string {
  let s = DICTS[current][key] ?? (tr as Record<string, string>)[key] ?? key;
  if (params) for (const k in params) s = s.split(`{${k}}`).join(String(params[k]));
  return s;
}

export type { I18nKey };
