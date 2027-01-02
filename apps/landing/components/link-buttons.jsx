import styles from './page.module.css';
import { SiteLink } from './site-link.jsx';

export function LinkButtons({ buttons, first = 'gold', rest, className = '' }) {
  if (buttons.length === 0) return null;
  return (
    <div className={`${styles.actions} ${className}`}>
      {buttons.map(({ label, link }, index) => {
        const variant = index === 0 ? first : rest;
        return <SiteLink key={index} link={link} className={`${styles.button} ${variant ? styles[variant] : ''}`}>{label}</SiteLink>;
      })}
    </div>
  );
}
