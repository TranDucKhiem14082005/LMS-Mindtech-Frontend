import { ScrollStrip } from '../../../components/scroll-strip.jsx';
import { goToPart } from '../go-to-part.js';
import styles from './part-nav.module.css';

export function PartNav({ label, parts }) {
  return (
    <ScrollStrip aria-label={label} className={styles.nav} trackClassName={styles.parts}>
      {parts.map(({ id, text }) => (
        <button key={id} type="button" className={styles.jump} onClick={() => goToPart(id)}>
          {text}
        </button>
      ))}
    </ScrollStrip>
  );
}

export function Part({ id, children }) {
  return (
    <div id={id} tabIndex={-1} className={styles.part}>
      {children}
    </div>
  );
}
