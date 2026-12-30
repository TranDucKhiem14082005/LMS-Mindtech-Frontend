import { ExternalLink } from 'lucide-react';
import { splitParagraphs } from '../lib/content.js';
import styles from './page.module.css';
import { Picture } from './picture.jsx';
import { RichText } from './rich-text.jsx';

export function ExtraBlocks({ blocks, tone }) {
  if (blocks.length === 0) return null;
  return (
    <section className={`${styles.band} ${tone ? styles[tone] : ''}`} aria-label="Thông tin thêm">
      <div className={`${styles.inner} ${styles.extras}`}>
        {blocks.map(({ title, text, image, link }, index) => (
          <article key={index} className={`${styles.extra} ${image ? styles.extraSplit : ''}`}>
            {image && <Picture name={image} className={styles.extraImage} />}
            <div className={styles.extraText}>
              <h2 className={styles.title}>{title}</h2>
              {splitParagraphs(text).map((part, position) => <p key={position}><RichText>{part}</RichText></p>)}
              {link && <p><a href={link} target="_blank" rel="noreferrer" className={styles.button} aria-label={`Xem thêm: ${title}`}>Xem thêm<ExternalLink size={18} aria-hidden="true" /></a></p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
