import Link from 'next/link';
import { Clock, Facebook, Mail, MapPin, Phone } from 'lucide-react';
import { APP_URL } from '../lib/config.js';
import { phoneHref, TRIAL_HREF } from '../lib/content.js';
import { iconOf } from '../lib/icons.js';
import { Picture } from './picture.jsx';
import styles from './site.module.css';

function Extra({ icon, title, text, link }) {
  const Icon = iconOf(icon);
  const label = text ? `${title}: ${text}` : title;
  return (
    <li>
      <Icon size={18} aria-hidden="true" />
      {link ? <a href={link} target="_blank" rel="noreferrer" className={styles.preLine}>{label}</a> : <span className={styles.preLine}>{label}</span>}
    </li>
  );
}

export function SiteFooter({ content }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div>
          <span className={styles.footerLogo}>
            <Picture name={content.logo} alt="MindTech" />
          </span>
          {content.slogan && <p>{content.slogan}</p>}
        </div>
        <nav aria-label="Liên kết cuối trang">
          <h2 className={styles.footerTitle}>Khám phá</h2>
          <ul className={styles.footerList}>
            <li><Link href="/khoa-hoc">Khóa học</Link></li>
            <li><Link href="/lo-trinh">Lộ trình học</Link></li>
            <li><Link href={TRIAL_HREF}>Đăng ký học thử</Link></li>
            <li><a href={APP_URL}>Đăng nhập hệ thống học tập</a></li>
          </ul>
        </nav>
        <div>
          <h2 className={styles.footerTitle}>Liên hệ</h2>
          <ul className={`${styles.footerList} ${styles.footerContact}`}>
            <li><Phone size={18} aria-hidden="true" /><a href={phoneHref(content.phone)}>{content.phone}</a></li>
            <li><Mail size={18} aria-hidden="true" /><a href={`mailto:${content.email}`}>{content.email}</a></li>
            <li><MapPin size={18} aria-hidden="true" /><span>{content.address}</span></li>
            {content.branches.map(({ name, address }, index) => <li key={index}><MapPin size={18} aria-hidden="true" /><span>{name}: {address}</span></li>)}
            <li><Clock size={18} aria-hidden="true" /><span>{content.hours.map((line) => <span key={line} className={styles.line}>{line}</span>)}</span></li>
            <li><Facebook size={18} aria-hidden="true" /><a href={content.facebook} target="_blank" rel="noreferrer">Facebook MindTech Nha Trang</a></li>
            {content.extras.map((extra, index) => <Extra key={index} {...extra} />)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
