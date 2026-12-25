/** Klavye + fare girdisi. Fare kilidi (pointer lock) yoksa ok tuşları kamerayı döndürür. */
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressedKeys = new Set();
    this.mouse = [false, false, false];
    this.mousePressed = [false, false, false];
    this.dx = 0; this.dy = 0; this.wheel = 0;
    this.locked = false;
    this.everLocked = false;
    this.onLockChange = null;
    this.joy = { x: 0, y: 0, sprint: false }; // dokunmatik joystick

    addEventListener('keydown', (e) => {
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressedKeys.add(e.code);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.reset());
    canvas.addEventListener('mousedown', (e) => {
      this.mouse[e.button] = true;
      this.mousePressed[e.button] = true;
    });
    addEventListener('mouseup', (e) => { this.mouse[e.button] = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    addEventListener('mousemove', (e) => {
      // Fare kilidi yoksa (ör. gömülü çerçevede) basılı tutup sürükleyerek kamera döner
      if (this.locked || e.buttons) { this.dx += e.movementX || 0; this.dy += e.movementY || 0; }
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas;
      if (this.locked) this.everLocked = true;
      this.onLockChange?.(this.locked);
    });
  }
  /** Basılı kalmış her şeyi bırakır (odak kaybı, arka plana geçiş, duraklatma). */
  reset() {
    this.keys.clear(); this.mouse = [false, false, false];
    Object.assign(this.joy, { x: 0, y: 0, sprint: false });
    this.endFrame();
  }
  requestLock() {
    try {
      const p = this.canvas.requestPointerLock?.();
      if (p && p.catch) p.catch(() => {});
    } catch { /* kilit desteklenmiyor: ok tuşlarıyla oynanır */ }
  }
  /** Dokunmatik düğmeler için sanal tuş basma/bırakma. */
  press(code) { this.keys.add(code); this.pressedKeys.add(code); }
  release(code) { this.keys.delete(code); }
  down(code) { return this.keys.has(code); }
  pressed(code) { return this.pressedKeys.has(code); }
  click(button = 0) { return this.mousePressed[button]; }
  endFrame() {
    this.pressedKeys.clear();
    this.mousePressed = [false, false, false];
    this.dx = 0; this.dy = 0; this.wheel = 0;
  }
}
