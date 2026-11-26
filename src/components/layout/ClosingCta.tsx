'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * The closing call-to-action sits above the footer on every page except the ones that already end
 * with an enquiry form: contact, find-a-space, all service pages and individual location pages.
 */
export function ClosingCtaGate({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/';
  const [top, sub] = pathname.split('/').filter(Boolean);
  const hidden = ['contact', 'find-a-space', 'services'].includes(top ?? '') || (top === 'locations' && !!sub);
  return hidden ? null : <>{children}</>;
}
