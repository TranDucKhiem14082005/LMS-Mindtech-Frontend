import { siteImageUrl } from '@mindtech/design-tokens/site-content.js';
import { IMAGES } from '../lib/images.js';

export function Picture({ name, alt = '', className, eager = false }) {
  if (!name) return null;
  const loading = eager ? 'eager' : 'lazy';
  if (!IMAGES[name]) return <img src={siteImageUrl(name)} alt={alt} className={className} loading={loading} />;
  const { src, width, height } = IMAGES[name];
  return <img src={src} width={width} height={height} alt={alt} className={className} loading={loading} />;
}
