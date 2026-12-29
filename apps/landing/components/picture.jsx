import { IMAGES } from '../lib/images.js';

export function Picture({ name, alt = '', className, eager = false }) {
  const { src, width, height } = IMAGES[name];
  return <img src={src} width={width} height={height} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} />;
}
