'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const year = () => new Date().getFullYear();

/** Copyright year, read on the client so statically rendered pages never show a stale year. */
export function CurrentYear() {
  return <span suppressHydrationWarning>{useSyncExternalStore(subscribe, year, year)}</span>;
}
