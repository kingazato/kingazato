import { EventBus } from './EventBus';

/**
 * Sahne ↔ arayüz komut kanalı.
 * Olaylar: 'place:start'(id) 'place:cancel' 'place:state'(id|null, valid) 'layout'(topPx, bottomPx)
 * 'rain' 'toggleNight' 'toast'(msg, kind) 'inspect'(uid|null) 'night'(bool) 'ready' 'bottle'
 * 'discovery'(id, result) 'waterAll' 'collectPond'
 */
export const hub = new EventBus();
