import Link from 'next/link';
import { TRIAL_HREF } from '../lib/content.js';
import styles from './page.module.css';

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

export function PageHero({ eyebrow, title, facts = [], lead, image, children }) {
  return (
    <section className={styles.pageHero}>
      <div className={`${styles.inner} ${image ? styles.split : ''}`}>
        <div>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.pageTitle}>{title}</h1>
          {facts.length > 0 && <ul className={styles.facts}>{facts.map((fact) => <li key={fact} className={styles.chip}>{fact}</li>)}</ul>}
          {lead && <p className={styles.lead}>{lead}</p>}
          {children && <div className={styles.actions}>{children}</div>}
        </div>
        {image && <div className={styles.frame}>{image}</div>}
      </div>
    </section>
  );
}

export function IconCard({ icon: Icon, title, children }) {
  return (
    <li className={styles.iconCard}>
      <span className={styles.circle}><Icon size={28} aria-hidden="true" /></span>
      <h3 className={styles.cardTitle}>{title}</h3>
      {children && <p>{children}</p>}
    </li>
  );
}

export function TrialCta({ title = 'Chưa biết con nên bắt đầu từ khóa nào?', text = 'MindTech sẽ tư vấn lộ trình phù hợp dựa trên độ tuổi, năng lực hiện tại và sở thích của học sinh.' }) {
  return (
    <section className={styles.band} aria-label="Đăng ký tư vấn">
      <div className={styles.inner}>
        <div className={styles.cta}>
          <div>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.lead}>{text}</p>
          </div>
          <Link href={TRIAL_HREF} className={`${styles.button} ${styles.gold}`}>Đăng ký học thử</Link>
        </div>
      </div>
    </section>
  );
}
