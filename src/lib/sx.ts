import type { CSSProperties } from 'react';

/**
 * Converts a CSS declaration string into a React style object.
 *
 * The approved Claude Design export keeps its layout as inline declarations that read the
 * design tokens in `styles/globals.css`. Carrying those declarations over verbatim (instead of
 * re-authoring them as utilities) is what keeps the implementation visually identical to the
 * design. Results are cached, and the output is deterministic on server and client.
 */
const cache = new Map<string, CSSProperties>();

function splitDeclarations(css: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    else if (ch === ';' && depth === 0) {
      out.push(css.slice(start, i));
      start = i + 1;
    }
  }
  out.push(css.slice(start));
  return out;
}

function toKey(prop: string): string {
  if (prop.startsWith('--')) return prop;
  const camel = prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  // Vendor prefixes: -webkit-mask-image -> WebkitMaskImage (the leading dash already upper-cases).
  return camel;
}

export function sx(css: string): CSSProperties {
  const hit = cache.get(css);
  if (hit) return hit;
  const style: Record<string, string> = {};
  for (const decl of splitDeclarations(css)) {
    const at = decl.indexOf(':');
    if (at < 0) continue;
    const prop = decl.slice(0, at).trim();
    const value = decl.slice(at + 1).trim();
    if (prop && value) style[toKey(prop)] = value;
  }
  const frozen = Object.freeze(style) as CSSProperties;
  cache.set(css, frozen);
  return frozen;
}
