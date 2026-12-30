import { ArrowRight, ExternalLink } from 'lucide-react';
import { splitParagraphs } from '../lib/content.js';
import { resolveLink } from '../lib/links.js';
import styles from './page.module.css';
import { Picture } from './picture.jsx';
import { RichText } from './rich-text.jsx';
import { SiteLink } from './site-link.jsx';

function BlockLink({ link, label, title }) {
  const Icon = resolveLink(link).kind === 'external' ? ExternalLink : ArrowRight;
  return <p><SiteLink link={link} className={styles.button} aria-label={`${label}: ${title}`}>{label}<Icon size={18} aria-hidden="true" /></SiteLink></p>;
}

export function ExtraBlocks({ blocks, tone }) {
  return (
    <section className={`${styles.band} ${tone ? styles[tone] : ''}`}>
      <div className={`${styles.inner} ${styles.extras}`}>
        {blocks.map(({ title, text, image, link, linkLabel }, index) => (
          <article key={index} className={`${styles.extra} ${image ? styles.extraSplit : ''}`}>
            <Picture name={image} className={styles.extraImage} />
            <div className={styles.extraText}>
              <h2 className={styles.title}>{title}</h2>
              {splitParagraphs(text).map((part, position) => <p key={position}><RichText>{part}</RichText></p>)}
              {link && linkLabel && <BlockLink link={link} label={linkLabel} title={title} />}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
