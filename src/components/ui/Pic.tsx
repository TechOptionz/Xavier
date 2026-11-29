import Image from 'next/image';
import { FILES, PLACEMENTS } from '@/data/images';
import { sx } from '@/lib/sx';

export const ICONS = {
  desks: 'M2 9h9v3H2zM13 9h9v3h-9zM7 15h10v3H7zM3 12v3M10 12v3M14 12v3M21 12v3M8 18v2M16 18v2',
  ejari: 'M6 3h8l4 4v14H6zM14 3v4h4M9 17v-4l3-2.500 3 2.500v4zM11.500 17v-2h1v2',
  corporate: 'M3 21V7h7v14M5.500 10h2M5.500 13h2M5.500 16h2M12 14h9v7h-9zM15 14v-2h3v2M12 17.500h9',
  pro: 'M3 6h18v12H3zM6 15c.400-1.600 1.300-2.500 2.500-2.500s2.100.900 2.500 2.500M8.500 10.500a1.250 1.250 0 1 0 0-.010M14 10h4M14 13h2M17.500 16.500a1.500 1.500 0 1 0 0-.010',
  'business-setup': 'M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-5h6v5M9.500 12l1.500 1.500 3-3',
  'trademark-registration': 'M12 3l7 3v5c0 4.500-2.900 8.300-7 10-4.100-1.700-7-5.500-7-10V6zM10.500 15V9h2a1.750 1.750 0 0 1 0 3.500h-2M12.500 12.500l1.500 2.500',
  wifi: 'M4 10a12 12 0 0 1 16 0M7 13.500a7.500 7.500 0 0 1 10 0M10 17a3 3 0 0 1 4 0M12 20h.010',
  cup: 'M5 10h12v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 11h1.500a2 2 0 0 1 0 4H17M8.500 7c0-1.500 1-1.500 1-3M12 7c0-1.500 1-1.500 1-3',
  printer: 'M7 8V4h10v4M5 8h14v8h-2M7 16H5M7 13h10v7H7zM9.500 16h5M9.500 18h3',
  meeting: 'M4 12h16v2H4zM6 14v5M18 14v5M8 9a1.500 1.500 0 1 0 0-.010M16 9a1.500 1.500 0 1 0 0-.010M12 8a1.500 1.500 0 1 0 0-.010',
  clean: 'M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6zM18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z',
  parking: 'M5 4h14v16H5zM10 16.500V8h3a2.500 2.500 0 0 1 0 5h-3',
  pin: 'M12 21s6-5.600 6-10.500a6 6 0 1 0-12 0C6 15.400 12 21 12 21zM12 12.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  chat: 'M4 5h16v11H9l-5 4z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.500l2.500 2.500 5-5.500',
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
} as const;

export type IconName = keyof typeof ICONS;

/** What a media frame shows: a placed photograph, a pictogram tile, or a numbered step panel. */
export interface PicSpec {
  /** Placement id from the image placement map (data/images.ts). */
  pid?: string;
  /** Three-digit file prefix, for photographs used outside a mapped placement. */
  file?: string;
  /** `fill` covers the frame; `inset` shows the photograph at its designed size on a soft-teal mat. */
  mode?: 'fill' | 'inset';
  icon?: IconName | string;
  /** Raw SVG path, overriding `icon`. */
  d?: string;
  num?: string;
  numColor?: string;
  cap?: string;
  pos?: string;
  ar?: string;
  alt?: string;
  /** Pictogram tile size in px. Without it the pictogram fills a soft-teal frame. */
  tile?: number;
  bg?: string;
  isz?: number;
}

interface PicProps extends PicSpec {
  /** `sizes` hint for responsive loading of fill-mode photographs. */
  sizes?: string;
  /** Preload (above-the-fold hero imagery). */
  preload?: boolean;
}

export const IMAGE_QUALITY = 90;
/** Quality for the large, preloaded first-screen photographs. */
export const HERO_IMAGE_QUALITY = 80;

export function resolvePhoto(spec: Pick<PicSpec, 'pid' | 'file'>) {
  const placement = spec.pid ? PLACEMENTS[spec.pid] : undefined;
  const file = placement ? FILES[placement.file] : spec.file ? FILES[spec.file] : undefined;
  if (!file) return null;
  return {
    src: file.src,
    alt: file.alt,
    pos: placement?.pos ?? '50% 50%',
    /** Designed display size for the placement (falls back to the file's intrinsic size). */
    w: placement?.w ?? file.w,
    h: placement?.h ?? file.h,
    /** Intrinsic file width: photographs are never shown larger than this. */
    max: file.w,
    fileW: file.w,
    fileH: file.h,
  };
}

/**
 * Media frame content. Always rendered inside a positioned, clipped frame; the wrapper fills it.
 * Mirrors the export's XImg component (fill / inset / pictogram / numbered panel).
 */
export function Pic({ sizes = '(max-width: 759px) 100vw, 50vw', preload = false, ...p }: PicProps) {
  const photo = resolvePhoto(p);
  const isNum = p.num != null && p.num !== '';
  const inset = p.mode === 'inset';
  const d = p.d || ICONS[p.icon as IconName] || ICONS.desks;
  let body;

  if (photo && !isNum && !inset) {
    body = (
      <Image
        src={photo.src}
        alt={p.alt ?? photo.alt}
        fill
        sizes={sizes}
        quality={preload ? HERO_IMAGE_QUALITY : IMAGE_QUALITY}
        preload={preload}
        fetchPriority={preload ? 'high' : undefined}
        loading={preload ? undefined : 'lazy'}
        style={sx(`object-fit:cover;object-position:${p.pos ?? photo.pos};display:block`)}
      />
    );
  } else if (photo && !isNum) {
    const maxW = Math.min(photo.w, photo.max);
    body = (
      <span style={sx('position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:#E0F3EF')}>
        <Image
          src={photo.src}
          alt={p.alt ?? photo.alt}
          width={photo.w}
          height={photo.h}
          sizes={`${maxW}px`}
          quality={IMAGE_QUALITY}
          loading="lazy"
          style={sx(`display:block;width:100%;height:auto;max-width:${maxW}px;max-height:100%;aspect-ratio:${p.ar ?? `${photo.w}/${photo.h}`};object-fit:cover;object-position:${p.pos ?? photo.pos};border-radius:12px`)}
        />
        {p.cap ? <span style={sx('font-size:var(--cap);font-weight:500;color:#19515E')}>{p.cap}</span> : null}
      </span>
    );
  } else if (isNum) {
    body = (
      <span style={sx('position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;gap:12px;padding:clamp(16px,3vw,36px);background:#19515E')}>
        <span aria-hidden="true" style={sx(`font-size:clamp(56px,9vw,128px);font-weight:400;line-height:.9;letter-spacing:-0.04em;color:${p.numColor ?? '#fff'}`)}>{p.num}</span>
        <span style={sx('display:flex;align-items:center;gap:14px')}>
          <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#58CBC0" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
            <path d={d} vectorEffect="non-scaling-stroke" />
          </svg>
          {p.cap ? <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#fff')}>{p.cap}</span> : null}
        </span>
      </span>
    );
  } else {
    const tile = p.tile ? `${p.tile}px` : '100%';
    const isz = p.isz ?? (p.tile ? Math.round(p.tile * 0.45) : 44);
    const bg = p.tile ? (p.bg ?? '#fff') : '#E0F3EF';
    body = (
      <span style={sx(`position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;background:${bg};text-align:center`)}>
        <span style={sx(`flex:none;width:${tile};height:${tile};border-radius:12px;background:#E0F3EF;display:flex;align-items:center;justify-content:center`)}>
          <svg width={isz} height={isz} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#19515E" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke">
            <path d={d} vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
        {p.cap ? <span style={sx('font-size:var(--bsm);font-weight:500;line-height:1.3;color:#19515E')}>{p.cap}</span> : null}
      </span>
    );
  }

  return <span style={sx('position:absolute;inset:0;display:block')}>{body}</span>;
}
