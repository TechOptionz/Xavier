'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IMAGE_QUALITY, Pic, resolvePhoto } from '@/components/ui/Pic';
import { pad2 } from '@/data/site';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

const TOTAL = 11;
// gallery-01 … gallery-11, in the approved order. The first is the featured photograph.
const PHOTOS = Array.from({ length: TOTAL }, (_, i) => resolvePhoto({ pid: `gallery-${pad2(i)}` })).filter((p): p is NonNullable<typeof p> => p !== null);

const NAV_BUTTON = 'width:44px;height:44px;border:1px solid rgba(255,255,255,.3);border-radius:10px;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer';

/** Gallery: featured photograph, masonry grid and an accessible lightbox (Esc, arrow keys, focus return). */
export function GalleryGrid() {
  const [open, setOpen] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const count = PHOTOS.length;

  const show = (i: number) => {
    lastFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(i);
  };
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? null : (o + d + count) % count)), [count]);

  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return undefined;
    const motion = getMotion();
    motion.lock(true);
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') {
        // Keep focus inside the dialog.
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); motion.lock(false); };
  }, [isOpen, close, step]);

  const current = open === null ? null : PHOTOS[open];

  return (
    <>
      <div data-enter="fade" data-delay="600" style={sx('margin-top:calc(-1 * clamp(110px,14vw,200px));background:#fff;border:1px solid rgba(25,81,94,.16);border-radius:16px;padding:12px')}>
        <button type="button" onClick={() => show(0)} aria-label="Open featured photo" style={sx('background:#E0F3EF;overflow:hidden;position:relative;width:100%;aspect-ratio:1200/559;min-height:220px;border:0;border-radius:12px;display:flex;align-items:flex-end;justify-content:space-between;cursor:zoom-in')}>
          <Pic pid="gallery-01" preload sizes="(max-width: 759px) calc(100vw - 72px), (max-width: 1199px) calc(100vw - 120px), 1176px" />
          <span style={sx('font-size:var(--cap);font-weight:500;color:#19515E')}>Featured</span>
        </button>
      </div>
      <div style={sx('column-count:var(--gcols);column-gap:16px')}>
        {PHOTOS.slice(1).map((p, k) => (
          <button key={p.src + k} data-reveal="rise" data-delay={200 + (k % 4) * 80} type="button" onClick={() => show(k + 1)} aria-label={`Open photo ${k + 2} of ${count}`} className="hv-fade" style={sx(`display:block;position:relative;width:100%;max-width:${p.max}px;aspect-ratio:${p.w}/${p.h};margin:0 0 16px;padding:0;border:0;border-radius:12px;overflow:hidden;background:#E0F3EF;cursor:zoom-in;break-inside:avoid;transition:opacity .5s cubic-bezier(.65,.04,.11,.87)`)}>
            <Image src={p.src} alt={p.alt} fill sizes="(max-width: 759px) 50vw, (max-width: 1199px) 33vw, 290px" quality={IMAGE_QUALITY} loading="lazy" style={sx(`object-fit:cover;object-position:${p.pos};display:block`)} />
          </button>
        ))}
      </div>

      {current && open !== null ? (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Photo viewer" data-native-scroll="1" onClick={close} style={sx('position:fixed;inset:0;z-index:80;background:rgba(25,81,94,.97);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:72px clamp(12px,4vw,72px) 32px;--focus:#58CBC0')}>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close photo viewer" className="hv-glass" style={sx(`position:absolute;top:20px;right:20px;${NAV_BUTTON}`)}>
            <svg width="18" height="18" viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
          </button>
          <Image key={current.src} onClick={(e) => e.stopPropagation()} src={current.src} alt={current.alt} width={current.fileW} height={current.fileH} sizes={`${Math.min(current.max, 1200)}px`} quality={IMAGE_QUALITY} style={sx(`display:block;width:auto;height:auto;max-width:min(100%,${Math.min(current.max, 1200)}px);max-height:72vh;border-radius:12px`)} />
          <div onClick={(e) => e.stopPropagation()} style={sx('display:flex;align-items:center;gap:16px')}>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="hv-glass" style={sx(NAV_BUTTON)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            </button>
            <span aria-live="polite" style={sx('min-width:64px;text-align:center;font-size:var(--bsm);font-weight:500;color:#fff')}>{open + 1} / {count}</span>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="hv-glass" style={sx(NAV_BUTTON)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
