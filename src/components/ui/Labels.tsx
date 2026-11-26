import type { ReactNode } from 'react';
import { sx } from '@/lib/sx';

type DataAttrs = { [key: `data-${string}`]: string | number | undefined };

/** Section label with the short crimson rule. */
export function Eyebrow({ children, color = 'var(--s-link)', css = '', ...rest }: { children: ReactNode; color?: string; css?: string } & DataAttrs) {
  return (
    <span style={sx(`display:inline-flex;align-items:center;gap:10px;font-size:var(--cap);font-weight:500;color:${color};${css}`)} {...rest}>
      <span style={sx('width:28px;height:1px;background:#F3385F')} />
      {children}
    </span>
  );
}

interface BadgeProps extends DataAttrs {
  children: ReactNode;
  /** `light` = white pill with crimson diamond; `dark` = deep-teal pill with teal diamond. */
  variant?: 'light' | 'dark';
  /** `shadow` = gradient hairline with soft shadow; `line` = hairline in the surface line colour. */
  edge?: 'shadow' | 'line';
}

/** Small pill label with the diamond marker. */
export function Badge({ children, variant = 'light', edge = 'shadow', ...rest }: BadgeProps) {
  const outer = edge === 'shadow'
    ? 'display:inline-flex;padding:1px;border-radius:6px;background:linear-gradient(rgba(0,0,0,.03),rgba(0,0,0,.15));box-shadow:0 4px 4px rgba(0,0,0,.04)'
    : 'display:inline-flex;padding:1px;border-radius:6px;background:var(--s-line)';
  const fill = variant === 'dark' ? 'background:#19515E;color:#fff' : 'background:#fff;color:#1B1117';
  const diamond = variant === 'dark' ? '#58CBC0' : '#F3385F';
  return (
    <span style={sx(outer)} {...rest}>
      <span style={sx(`display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:5px;${fill};font-size:var(--cap);font-weight:500;letter-spacing:-0.02em`)}>
        <span style={sx(`width:7px;height:7px;transform:rotate(45deg);border:1.25px solid ${diamond}`)} />
        {children}
      </span>
    </span>
  );
}

/** The 16px tick used in feature lists. */
export function TickIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={sx('flex:none')}>
      <path d="M3 8.5l3.2 3.2L13 4.800" fill="none" stroke="#19515E" strokeWidth="1.5" />
    </svg>
  );
}
