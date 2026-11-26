'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { getMotion } from '@/lib/motion';

/**
 * Boots the motion engine once and keeps it in step with client-side navigation: any smoothed
 * scroll still in flight is cancelled when the route changes, and tracks are re-measured for the
 * new page. Renders nothing.
 */
export function MotionProvider() {
  const pathname = usePathname();

  useEffect(() => {
    const motion = getMotion();
    motion.stop();
    motion.lock(false);
    motion.remeasure();
  }, [pathname]);

  return null;
}
