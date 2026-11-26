import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  children?: ReactNode;
  /** `data-*` attributes (reveal hooks, hover hooks) are forwarded as-is. */
  [key: `data-${string}`]: string | number | undefined;
};

/** Internal routes use next/link; tel:, mailto: and external URLs render a plain anchor. */
export function Anchor({ href, children, ...rest }: Props) {
  if (href.startsWith('/')) {
    return <Link href={href} {...rest}>{children}</Link>;
  }
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})} {...rest}>
      {children}
    </a>
  );
}
