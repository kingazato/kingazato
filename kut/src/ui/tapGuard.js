const clock = performance.now.bind(performance);

/**
 * Kendiliğinden açılan seçimlerde yanlış dokunuşu eler. Pencereyi açan parmağın kalkışı ya da konuşmayı hızlı geçen
 * parmağın bir sonraki dokunuşu, altında beliren düğmeye denk gelip seçim sayılıyordu (ör. "Konuş"a basınca meydana gitmek).
 * Dokunuş ancak pencere açıldıktan sonra başlamışsa ve öncesinde ms kadar durulmuşsa sayılır; erken dokunuş süreyi uzatır.
 * Klavye ve kodla basma (click()) etkilenmez. Dönen işlev süreyi yeniden başlatır.
 */
export function guardTaps(el, ms = 350) {
  let wait = ms, quiet = 0, fresh = false;
  const reset = (n = ms) => { wait = n; quiet = clock() + n; fresh = false; };
  el.addEventListener('pointerdown', () => { const t = clock(); fresh = t >= quiet; if (!fresh) quiet = t + wait; }, true);
  el.addEventListener('click', (e) => {
    if (!e.isTrusted || !e.detail) return;
    const ok = fresh; fresh = false;
    if (ok) return;
    e.stopImmediatePropagation(); e.preventDefault();
    quiet = Math.max(quiet, clock() + wait);
  }, true);
  reset();
  return reset;
}
