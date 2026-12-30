import Link from 'next/link';
import { resolveLink } from '../lib/links.js';

export function SiteLink({ link, children, ...props }) {
  if (!link) return <span className={props.className}>{children}</span>;
  const { kind, href } = resolveLink(link);
  if (kind === 'page') return <Link href={href} {...props}>{children}</Link>;
  const newTab = kind === 'external' ? { target: '_blank', rel: 'noreferrer' } : {};
  return <a href={href} {...newTab} {...props}>{children}</a>;
}
