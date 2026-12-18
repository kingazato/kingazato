const KEY = 'kut-bozkir-save-v1';

export function hasSave() {
  try { return !!localStorage.getItem(KEY); } catch { return false; }
}
export function loadSave() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function writeSave(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* depolama kapalı olabilir */ }
}
export function clearSave() {
  try { localStorage.removeItem(KEY); } catch { /* yok say */ }
}
