/**
 * Shared animation scheduler (FIX_SPEC Phase 4): ONE requestAnimationFrame
 * loop drives every canvas on the page. Subscribers only run while their
 * element is on screen; the loop stops entirely when nothing is visible,
 * the tab is hidden, or animations are toggled off.
 */

type Subscriber = {
  el: Element;
  fn: (t: number, dt: number) => void;
  visible: boolean;
};

const subscribers = new Set<Subscriber>();
let raf = 0;
let last = 0;
let elapsed = 0;
let enabled = true;
let io: IntersectionObserver | null = null;

function ensureIO() {
  if (io) return;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        for (const s of subscribers) {
          if (s.el === e.target) s.visible = e.isIntersecting;
        }
      }
      maybeRun();
    },
    { threshold: 0.02 },
  );
}

function maybeRun() {
  const anyVisible = [...subscribers].some((s) => s.visible);
  if (enabled && anyVisible && !raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  } else if ((!enabled || !anyVisible) && raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

function tick(now: number) {
  raf = requestAnimationFrame(tick);
  const rawDt = (now - last) / 1000;
  const dt = Number.isFinite(rawDt) ? Math.min(0.05, Math.max(0, rawDt)) : 0.016;
  last = now;
  if (document.hidden) return;
  elapsed += dt;
  for (const s of subscribers) {
    if (s.visible) s.fn(elapsed, dt);
  }
  // stop when nothing visible (IO callback restarts via maybeRun)
  if (![...subscribers].some((s) => s.visible)) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

/** Register a canvas draw callback. Returns unsubscribe. fn receives (elapsedSeconds, dtSeconds). */
export function subscribe(el: Element, fn: (t: number, dt: number) => void): () => void {
  ensureIO();
  const sub: Subscriber = { el, fn, visible: false };
  subscribers.add(sub);
  io!.observe(el);
  maybeRun();
  return () => {
    subscribers.delete(sub);
    io?.unobserve(el);
    maybeRun();
  };
}

/** Global on/off (Animations toggle in the top bar drives this via SparkContext). */
export function setSchedulerEnabled(v: boolean) {
  enabled = v;
  if (!v && raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  } else {
    maybeRun();
  }
}

export function schedulerNow() {
  return elapsed;
}
