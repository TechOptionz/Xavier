'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { LOCATIONS, SERVICES } from '@/data/site';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

type Menu = 'svc' | 'loc' | null;

const NAV_LINK = 'font-size:var(--lab);font-weight:500;letter-spacing:-0.01em;color:var(--s-fg);padding:6px 12px;border-radius:20px;transition:color .3s,background .3s';
const DROP_LINK = 'font-size:var(--lab);font-weight:500;color:var(--s-fg);padding:6px 12px;border-radius:20px;transition:color .3s,background .3s';
const MOBILE_LINK = 'padding:16px 0;border-bottom:1px solid var(--s-line);color:var(--s-fg);font-size:18px;font-weight:500;letter-spacing:-0.02em';
const MOBILE_TOGGLE = `display:flex;justify-content:space-between;align-items:center;padding:16px 0;border:0;border-bottom:1px solid var(--s-line);background:transparent;color:var(--s-fg);font-size:18px;font-weight:500;letter-spacing:-0.02em;text-align:left;cursor:pointer`;
const MOBILE_SUB = 'padding:11px 0;color:var(--s-sub);font-size:15px';

function Caret({ size = 10, stroke = 1.25, css }: { size?: number; stroke?: number; css?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" style={css ? sx(css) : undefined}>
      <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth={stroke} />
    </svg>
  );
}

function Dropdown({ open, allHref, allLabel, items }: { open: boolean; allHref: string; allLabel: string; items: Array<{ href: string; label: string }> }) {
  return (
    <div style={sx(`position:absolute;top:100%;left:0;padding-top:12px;opacity:${open ? 1 : 0};visibility:${open ? 'visible' : 'hidden'};transform:${open ? 'scale(1)' : 'scale(.98)'};transform-origin:top left;transition:opacity .24s,transform .24s cubic-bezier(.34,1.3,.64,1),visibility .24s`)}>
      <div style={sx('width:280px;padding:12px;border-radius:16px;background:var(--s-bg);border:1px solid var(--s-line);box-shadow:0 10px 20px rgba(25,81,94,.1);display:flex;flex-direction:column;gap:4px')}>
        <Link href={allHref} className="hv-nav" style={sx(DROP_LINK)}>{allLabel}</Link>
        {items.map((it) => (
          <Link key={it.href} href={it.href} className="hv-nav" style={sx(DROP_LINK)}>{it.label}</Link>
        ))}
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState<Menu>(null);
  const [mobile, setMobile] = useState(false);
  const [acc, setAcc] = useState<Menu>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);
  const stateRef = useRef({ menu, mobile });

  useEffect(() => { stateRef.current = { menu, mobile }; }, [menu, mobile]);

  // Close everything and show the header again after a navigation.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setMenu(null);
    setMobile(false);
    setAcc(null);
  }
  useEffect(() => {
    if (headerRef.current) headerRef.current.style.transform = 'none';
    lastY.current = window.scrollY;
  }, [pathname]);

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const el = headerRef.current;
      if (!el) return;
      const { menu: m, mobile: mob } = stateRef.current;
      if (getMotion().reduce || mob || m) { el.style.transform = 'none'; lastY.current = y; return; }
      const d = y - lastY.current;
      if (Math.abs(d) < 5) return;
      el.style.transform = d > 0 && y > 120 ? 'translateY(-90px)' : 'none';
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile menu: lock page scroll and play the entrance.
  useEffect(() => {
    const motion = getMotion();
    motion.lock(mobile);
    if (mobile && headerRef.current) headerRef.current.style.transform = 'none';
    const el = mobileRef.current;
    if (mobile && el && !motion.reduce) {
      const ease = 'cubic-bezier(.6,0,.4,1)';
      el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: ease });
      el.querySelectorAll<HTMLElement>('[data-m]').forEach((n, i) => {
        n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 100 + i * 40, easing: ease, fill: 'backwards' });
      });
    }
    return () => motion.lock(false);
  }, [mobile]);

  useEffect(() => {
    if (!mobile) return undefined;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setMobile(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobile]);

  const onNavKey = useCallback((e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Escape') return;
    setMenu(null);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, []);

  const services = SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.name }));
  const locations = LOCATIONS.map((l) => ({ href: `/locations/${l.slug}`, label: l.name }));
  const closeMobile = () => setMobile(false);

  return (
    <>
      <header ref={headerRef} data-tone="white" style={sx('position:fixed;top:0;left:0;right:0;z-index:50;background:var(--s-bg);border-bottom:1px solid var(--s-line);padding:0 var(--gut);transition:transform .3s cubic-bezier(.44,0,.56,1)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;height:84px;padding:0 var(--pad);display:flex;align-items:center;gap:32px;border-left:1px solid var(--s-line);border-right:1px solid var(--s-line)')}>
          <Link href="/" aria-label="Xavier Business Centre, home" style={sx('display:flex;flex:none')}>
            <Image src="/branding/xavier-logo-horizontal.png" alt="Xavier Business Centre" width={720} height={183} sizes="180px" quality={90} preload style={sx('width:var(--logow);height:auto;display:block')} />
          </Link>
          <nav aria-label="Primary" onKeyDown={onNavKey} style={sx('display:var(--ddesk);align-items:center;gap:10px;flex:1;min-width:0')}>
            <Link href="/spaces" className="hv-nav" style={sx(NAV_LINK)}>Spaces</Link>
            <div onMouseEnter={() => setMenu('svc')} onMouseLeave={() => setMenu(null)} onFocus={() => setMenu('svc')} onBlur={() => setMenu(null)} style={sx('position:relative')}>
              <Link href="/services" aria-haspopup="true" aria-expanded={menu === 'svc'} className="hv-nav" style={sx(`display:flex;align-items:center;gap:6px;${NAV_LINK}`)}>Business services<Caret /></Link>
              <Dropdown open={menu === 'svc'} allHref="/services" allLabel="All business services" items={services} />
            </div>
            <div onMouseEnter={() => setMenu('loc')} onMouseLeave={() => setMenu(null)} onFocus={() => setMenu('loc')} onBlur={() => setMenu(null)} style={sx('position:relative')}>
              <Link href="/locations" aria-haspopup="true" aria-expanded={menu === 'loc'} className="hv-nav" style={sx(`display:flex;align-items:center;gap:6px;${NAV_LINK}`)}>Locations<Caret /></Link>
              <Dropdown open={menu === 'loc'} allHref="/locations" allLabel="All locations" items={locations} />
            </div>
            <Link href="/about" className="hv-nav" style={sx(NAV_LINK)}>About</Link>
            <Link href="/gallery" className="hv-nav" style={sx(NAV_LINK)}>Gallery</Link>
            <Link href="/contact" className="hv-nav" style={sx(NAV_LINK)}>Contact</Link>
          </nav>
          <div style={sx('display:flex;align-items:center;gap:12px;margin-left:auto')}>
            <Link href="/find-a-space" className="ac-98" style={sx('display:flex;align-items:center;height:36px;padding:0 12px;border-radius:10px;background:#F3385F;color:var(--on-crimson);font-size:var(--lab);font-weight:600;white-space:nowrap;transition:transform .2s')}>Find a space</Link>
            <button type="button" onClick={() => { setMobile((v) => !v); setAcc(null); }} aria-label="Menu" aria-expanded={mobile} aria-controls="mobile-menu" style={sx('display:var(--dmob);align-items:center;justify-content:center;width:44px;height:44px;border:0;background:transparent;color:var(--s-fg);cursor:pointer;padding:0')}>
              {mobile ? (
                <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 7h16M3 15h16" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {mobile ? (
        <div ref={mobileRef} id="mobile-menu" data-native-scroll="1" data-tone="white" style={sx('position:fixed;top:85px;left:0;right:0;bottom:0;z-index:49;background:var(--s-bg);overflow-y:auto;padding:16px calc(var(--gut) + var(--pad)) 40px')}>
          <nav aria-label="Mobile" style={sx('display:flex;flex-direction:column')}>
            <Link data-m="1" href="/" onClick={closeMobile} style={sx(MOBILE_LINK)}>Home</Link>
            <Link data-m="1" href="/spaces" onClick={closeMobile} style={sx(MOBILE_LINK)}>Spaces</Link>
            <button data-m="1" type="button" onClick={() => setAcc((v) => (v === 'svc' ? null : 'svc'))} aria-expanded={acc === 'svc'} style={sx(MOBILE_TOGGLE)}>
              Business services<Caret size={14} stroke={1.1} css={`transform:${acc === 'svc' ? 'rotate(180deg)' : 'none'};transition:transform .3s`} />
            </button>
            {acc === 'svc' ? (
              <div style={sx('display:flex;flex-direction:column;padding:8px 0 12px 16px;border-bottom:1px solid var(--s-line)')}>
                <Link href="/services" onClick={closeMobile} style={sx(MOBILE_SUB)}>All business services</Link>
                {services.map((s) => <Link key={s.href} href={s.href} onClick={closeMobile} style={sx(MOBILE_SUB)}>{s.label}</Link>)}
              </div>
            ) : null}
            <button data-m="1" type="button" onClick={() => setAcc((v) => (v === 'loc' ? null : 'loc'))} aria-expanded={acc === 'loc'} style={sx(MOBILE_TOGGLE)}>
              Locations<Caret size={14} stroke={1.1} css={`transform:${acc === 'loc' ? 'rotate(180deg)' : 'none'};transition:transform .3s`} />
            </button>
            {acc === 'loc' ? (
              <div style={sx('display:flex;flex-direction:column;padding:8px 0 12px 16px;border-bottom:1px solid var(--s-line)')}>
                <Link href="/locations" onClick={closeMobile} style={sx(MOBILE_SUB)}>All locations</Link>
                {locations.map((l) => <Link key={l.href} href={l.href} onClick={closeMobile} style={sx(MOBILE_SUB)}>{l.label}</Link>)}
              </div>
            ) : null}
            <Link data-m="1" href="/about" onClick={closeMobile} style={sx(MOBILE_LINK)}>About</Link>
            <Link data-m="1" href="/gallery" onClick={closeMobile} style={sx(MOBILE_LINK)}>Gallery</Link>
            <Link data-m="1" href="/faq" onClick={closeMobile} style={sx(MOBILE_LINK)}>FAQ</Link>
            <Link data-m="1" href="/contact" onClick={closeMobile} style={sx(MOBILE_LINK)}>Contact</Link>
          </nav>
          <div data-m="1" style={sx('display:flex;flex-direction:column;gap:12px;margin-top:28px')}>
            <Link href="/find-a-space" onClick={closeMobile} style={sx('display:flex;align-items:center;justify-content:center;height:48px;border-radius:10px;background:#F3385F;color:var(--on-crimson);font-size:15px;font-weight:600')}>Find a space</Link>
            <Link href="/find-a-space?intent=tour" onClick={closeMobile} style={sx('display:flex;align-items:center;justify-content:center;height:48px;border-radius:10px;border:1px solid var(--s-out);color:var(--s-out);font-size:15px;font-weight:500')}>Book a tour</Link>
          </div>
          <Image src="/branding/xavier-logo-horizontal.png" alt="Xavier Business Centre" width={720} height={183} sizes="180px" quality={90} style={sx('width:140px;height:auto;display:block;margin:40px 0 0')} />
        </div>
      ) : null}
    </>
  );
}
