import type { ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Anchor } from './Anchor';

type DataAttrs = { [key: `data-${string}`]: string | number | undefined };

export function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M7 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path data-shaft="1" d="M3 8h7.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function ChevronIcon({ size = 12, css }: { size?: number; css?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true" style={css ? sx(css) : undefined}>
      <path d="M4.5 2.5L8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

interface ButtonProps extends DataAttrs {
  href: string;
  children: ReactNode;
  /** `sm` = 41px tall (home, closing CTA); `md` = 44px tall (page heroes and sections). */
  size?: 'sm' | 'md';
  /** Stretches to the full row on mobile (reads --btnw) and centres the label. */
  block?: boolean;
  /** Extra declarations appended to the base style. */
  css?: string;
}

/** Primary crimson call-to-action with the chevron that grows into an arrow on hover. */
export function PrimaryButton({ href, children, size = 'md', block = false, css = '', ...rest }: ButtonProps) {
  const dims = size === 'sm' ? 'height:41px;padding:0 12px' : 'height:44px;padding:0 14px';
  const layout = block ? 'justify-content:center;gap:8px;width:var(--btnw)' : 'gap:8px';
  return (
    <Anchor
      data-btn="1"
      href={href}
      className="ac-98"
      style={sx(`display:inline-flex;align-items:center;${layout};${dims};border-radius:10px;background:#F3385F;color:var(--on-crimson);font-size:var(--btn);font-weight:600;letter-spacing:-0.02em;${css}`)}
      {...rest}
    >
      {children}
      <ArrowIcon />
    </Anchor>
  );
}

/** Outlined secondary button. Colours follow the surrounding surface tone. */
export function OutlineButton({ href, children, size = 'md', css = '', ...rest }: Omit<ButtonProps, 'block'>) {
  const dims = size === 'sm' ? 'height:41px;padding:0 12px' : 'height:44px;padding:0 14px';
  return (
    <Anchor
      href={href}
      className="hv-line ac-98"
      style={sx(`display:inline-flex;align-items:center;justify-content:center;width:var(--btnw);${dims};border-radius:10px;border:1px solid var(--s-out);color:var(--s-out);font-size:var(--btn);font-weight:500;letter-spacing:-0.02em;transition:background .4s;${css}`)}
      {...rest}
    >
      {children}
    </Anchor>
  );
}

interface TextLinkProps extends DataAttrs {
  href: string;
  children: ReactNode;
  /** Text colour; defaults to the surface link colour. */
  color?: string;
  css?: string;
}

/** Inline text link with a chevron that nudges on hover. */
export function TextLink({ href, children, color = 'var(--s-link)', css = '', ...rest }: TextLinkProps) {
  return (
    <Anchor
      data-link="1"
      href={href}
      style={sx(`display:inline-flex;align-items:center;gap:6px;min-height:28px;font-size:var(--btn);font-weight:500;color:${color};${css}`)}
      {...rest}
    >
      {children}
      <ChevronIcon />
    </Anchor>
  );
}
