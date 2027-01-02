import { iconOf } from '../lib/icons.js';
import { LinkButtons } from './link-buttons.jsx';
import styles from './page.module.css';
import { SiteLink } from './site-link.jsx';

export function Band({ tone, id, title, lead, children }) {
  return (
    <section className={`${styles.band} ${tone ? styles[tone] : ''}`} aria-labelledby={id}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id={id} className={styles.title}>{title}</h2>
          {lead && <p className={styles.lead}>{lead}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PageHead({ title, lead }) {
  return (
    <div className={styles.head}>
      <h1 className={styles.pageTitle}>{title}</h1>
      {lead && <p className={styles.lead}>{lead}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, facts = [], lead, image, buttons }) {
  return (
    <section className={styles.pageHero}>
      <div className={`${styles.inner} ${image ? styles.split : ''}`}>
        <div className={image ? '' : styles.heroOnly}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.pageTitle}>{title}</h1>
          {facts.length > 0 && <ul className={styles.facts}>{facts.map((fact) => <li key={fact} className={styles.chip}>{fact}</li>)}</ul>}
          {lead && <p className={styles.lead}>{lead}</p>}
          <LinkButtons buttons={buttons} rest="onDark" />
        </div>
        {image && <div className={styles.frame}>{image}</div>}
      </div>
    </section>
  );
}

export function IconCard({ icon, title, footer, children }) {
  const Icon = iconOf(icon);
  return (
    <li className={styles.iconCard}>
      <span className={styles.circle}><Icon size={28} aria-hidden="true" /></span>
      <h3 className={styles.cardTitle}>{title}</h3>
      {children && <p>{children}</p>}
      {footer}
    </li>
  );
}

export function TrialCta({ content: { ctaTitle, ctaText, ctaButton, ctaLink } }) {
  return (
    <section className={styles.band} aria-label={ctaTitle}>
      <div className={styles.inner}>
        <div className={styles.cta}>
          <div>
            <h2 className={styles.title}>{ctaTitle}</h2>
            {ctaText && <p className={styles.lead}>{ctaText}</p>}
          </div>
          {ctaButton && ctaLink && <SiteLink link={ctaLink} className={`${styles.button} ${styles.gold}`}>{ctaButton}</SiteLink>}
        </div>
      </div>
    </section>
  );
}
