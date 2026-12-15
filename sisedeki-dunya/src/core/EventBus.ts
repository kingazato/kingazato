type Handler = (...args: any[]) => void;

/** Basit olay yayıncısı: oyun mantığı ↔ sahne ↔ arayüz iletişimi */
export class EventBus {
  private map = new Map<string, Set<Handler>>();
  on(ev: string, fn: Handler): () => void {
    if (!this.map.has(ev)) this.map.set(ev, new Set());
    this.map.get(ev)!.add(fn);
    return () => this.off(ev, fn);
  }
  off(ev: string, fn: Handler): void {
    this.map.get(ev)?.delete(fn);
  }
  emit(ev: string, ...args: any[]): void {
    this.map.get(ev)?.forEach((fn) => fn(...args));
  }
}
