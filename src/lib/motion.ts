/**
 * Xavier motion engine. A typed port of the design export's `xavier.js` helpers:
 *
 *  - Reveals: `[data-reveal]` elements animate in once when they enter the viewport
 *    (`words`, `fade`, `up`, `rise`, `block`, `tall`), with an optional `data-delay` in ms.
 *  - Scroll tracks: a tall `[data-track]` element with a sticky child exposes its scroll progress
 *    as the `--p` custom property (0..1) and to an optional callback.
 *  - Lenis-style wheel smoothing for fine pointers.
 *
 * The engine is a browser singleton created on first use. It observes the whole document, so it
 * keeps working across client-side navigations without per-page set-up, and it never intercepts
 * native scrolling. With `prefers-reduced-motion` the pinned sections fall back to normal flow.
 */

type TrackFn = (progress: number, el: HTMLElement) => void;

export interface Motion {
  readonly reduce: boolean;
  /** Registers a scroll track. Returns an unsubscribe function. */
  track(el: HTMLElement, fn?: TrackFn): () => void;
  /** True when scroll-pinned layouts are active (desktop/tablet widths, motion allowed). */
  pinned(): boolean;
  remeasure(): void;
  setSmooth(on: boolean): void;
  /** Cancels any in-flight smoothed scroll. */
  stop(): void;
  toTop(): void;
  /** Locks page scrolling behind overlays (mobile menu, lightbox). */
  lock(on: boolean): void;
}

const SPRING = 'cubic-bezier(0.22,1,0.36,1)';
const WORD = 'cubic-bezier(0.6,0,0.4,1)';
const EXPO = 'cubic-bezier(0.19,1,0.22,1)';

let instance: Motion | null = null;

function create(): Motion {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new WeakSet<Element>();

  function words(el: HTMLElement, delay: number) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    const spans: HTMLElement[] = [];
    const undo: Array<() => void> = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    nodes.forEach((n) => {
      const value = n.nodeValue ?? '';
      if (!value.trim() || !n.parentNode) return;
      const made: Node[] = [];
      const ref = n.nextSibling;
      value.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        let node: Node;
        if (/^\s+$/.test(part)) node = document.createTextNode(part);
        else {
          const span = document.createElement('span');
          span.textContent = part;
          span.style.cssText = 'display:inline-block;will-change:transform,opacity,filter';
          spans.push(span);
          node = span;
        }
        n.parentNode!.insertBefore(node, ref);
        made.push(node);
      });
      n.nodeValue = '';
      undo.push(() => {
        made.forEach((m) => m.parentNode?.removeChild(m));
        if (n.nodeValue === '') n.nodeValue = value;
      });
    });
    let last: Animation | undefined;
    spans.forEach((s, i) => {
      last = s.animate(
        [{ opacity: 0, transform: 'translateY(5px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 800, delay: delay + 100 + i * 20, easing: WORD, fill: 'backwards' },
      );
    });
    const done = () => undo.forEach((f) => f());
    if (last) last.finished.then(done, done);
    else done();
  }

  function play(el: HTMLElement) {
    const type = el.dataset.reveal ?? '';
    const delay = Number(el.dataset.delay) || 0;
    el.style.opacity = '';
    if (reduce) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'backwards' });
      return;
    }
    if (type === 'words') { words(el, delay); return; }
    const offsets: Record<string, number> = { fade: 0, up: 10, rise: 20, block: 40, tall: window.innerWidth < 760 ? 40 : 150 };
    const y = offsets[type] || 0;
    el.animate(
      [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
      { duration: type === 'tall' ? 1500 : 1000, delay, easing: type === 'tall' ? EXPO : SPRING, fill: 'backwards' },
    );
  }

  const pending = new Set<HTMLElement>();
  let io: IntersectionObserver | null = null;

  function reveal(el: HTMLElement, instant?: boolean) {
    if (!pending.has(el)) return;
    pending.delete(el);
    io?.unobserve(el);
    if (instant) { el.style.opacity = ''; return; }
    try { play(el); } catch { el.style.opacity = ''; }
  }

  try {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        if (e.intersectionRatio >= 0.35 || e.intersectionRect.height >= Math.min(120, window.innerHeight * 0.2)) reveal(e.target as HTMLElement);
      });
    }, { threshold: [0, 0.1, 0.2, 0.35, 0.5, 0.75, 1] });
  } catch { io = null; }

  // Failsafe: content never stays hidden. Anything in or above the viewport is shown even if the observer misses it.
  function sweep() {
    if (!pending.size) return;
    const vh = window.innerHeight || 800;
    Array.from(pending).forEach((el) => {
      if (!el.isConnected) { pending.delete(el); io?.unobserve(el); return; }
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      if (r.bottom < 0) reveal(el, true);
      else if (r.top < vh * 0.92) reveal(el);
    });
  }
  window.setInterval(sweep, 400);
  window.addEventListener('scroll', sweep, { passive: true });
  window.addEventListener('resize', sweep);
  window.addEventListener('beforeprint', () => Array.from(pending).forEach((el) => reveal(el, true)));

  function register(el: HTMLElement) {
    if (seen.has(el)) return;
    seen.add(el);
    if (typeof el.animate !== 'function') return;
    el.style.opacity = '0';
    pending.add(el);
    io?.observe(el);
  }

  // Scroll tracks.
  const tracks = new Map<HTMLElement, TrackFn | null>();
  let traf = 0;
  function measure() {
    traf = 0;
    const vh = window.innerHeight || 800;
    tracks.forEach((fn, el) => {
      if (!el.isConnected) { tracks.delete(el); return; }
      const r = el.getBoundingClientRect();
      const span = r.height - vh;
      const p = el.dataset.track === 'view'
        ? Math.min(1, Math.max(0, (vh * 0.8 - r.top) / Math.max(1, r.height)))
        : span > 4 ? Math.min(1, Math.max(0, -r.top / span)) : (r.top < vh * 0.4 ? 1 : 0);
      el.style.setProperty('--p', p.toFixed(4));
      if (fn) { try { fn(p, el); } catch { /* a track callback must never break scrolling */ } }
    });
  }
  function reqMeasure() { if (!traf) traf = requestAnimationFrame(measure); }
  window.addEventListener('scroll', reqMeasure, { passive: true });
  window.addEventListener('resize', reqMeasure);
  if (reduce) root.dataset.reduce = '1';

  function scan(node: Element | Document) {
    if (node instanceof HTMLElement) {
      if (node.matches('[data-reveal]')) register(node);
      if (node.matches('[data-track]') && !tracks.has(node)) { tracks.set(node, null); reqMeasure(); }
    }
    node.querySelectorAll<HTMLElement>('[data-reveal]').forEach(register);
    node.querySelectorAll<HTMLElement>('[data-track]').forEach((el) => {
      if (!tracks.has(el)) { tracks.set(el, null); reqMeasure(); }
    });
  }
  new MutationObserver((mutations) => {
    mutations.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) scan(n as Element); }));
  }).observe(root, { childList: true, subtree: true });
  scan(document);
  // From here on, inline styles own the hidden state (see the pre-hydration rule in globals.css).
  root.setAttribute('data-motion', '');

  // Lenis-style wheel smoothing (desktop pointers only).
  const sm = { on: true, target: 0, cur: 0, raf: 0 };
  function tick() {
    sm.cur += (sm.target - sm.cur) * 0.12;
    if (Math.abs(sm.target - sm.cur) < 0.5) { sm.cur = sm.target; sm.raf = 0; window.scrollTo(0, sm.cur); return; }
    window.scrollTo(0, sm.cur);
    sm.raf = requestAnimationFrame(tick);
  }
  function stop() { if (sm.raf) cancelAnimationFrame(sm.raf); sm.raf = 0; }
  window.addEventListener('wheel', (e) => {
    if (!sm.on || reduce || e.ctrlKey || e.defaultPrevented || !window.matchMedia('(pointer:fine)').matches) return;
    const target = e.target as Element | null;
    if (root.dataset.lock || target?.closest?.('[data-native-scroll]')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (!sm.raf) { sm.cur = window.scrollY; sm.target = window.scrollY; }
    let d = e.deltaY;
    if (e.deltaMode === 1) d *= 40; else if (e.deltaMode === 2) d *= window.innerHeight;
    sm.target = Math.max(0, Math.min(root.scrollHeight - window.innerHeight, sm.target + d));
    if (!sm.raf) sm.raf = requestAnimationFrame(tick);
  }, { passive: false });
  window.addEventListener('keydown', stop);
  window.addEventListener('pointerdown', stop);

  return {
    reduce,
    track(el, fn) {
      tracks.set(el, fn ?? null);
      reqMeasure();
      return () => { tracks.delete(el); };
    },
    pinned: () => !reduce && window.innerWidth >= 760,
    remeasure: reqMeasure,
    setSmooth(on) { sm.on = !!on; if (!on) stop(); },
    stop,
    toTop() { stop(); window.scrollTo(0, 0); },
    lock(on) {
      if (on) { stop(); root.dataset.lock = '1'; document.body.style.overflow = 'hidden'; }
      else { delete root.dataset.lock; document.body.style.overflow = ''; }
    },
  };
}

/** Returns the motion engine, creating it on first call. Browser only. */
export function getMotion(): Motion {
  if (!instance) instance = create();
  return instance;
}
