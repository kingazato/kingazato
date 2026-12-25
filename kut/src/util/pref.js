/** Küçük tercihler (ses, titreşim…): depo kapalıysa oyunu durdurmadan varsayılan döner. */
export function readPref(k, def = null) { try { return localStorage.getItem(k) ?? def; } catch { return def; } }
export function writePref(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
