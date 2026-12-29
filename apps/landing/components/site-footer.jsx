import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { APP_URL } from '../lib/config.js';
import { CONTACT, TRIAL_HREF } from '../lib/content.js';
import { Picture } from './picture.jsx';
import styles from './site.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div>
          <span className={styles.footerLogo}>
            <Picture name="logo" alt="MindTech" />
          </span>
          <p>Trung tâm Giáo dục Công nghệ MindTech. Khơi nguồn tư duy - Kiến tạo tương lai.</p>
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
          <ul className={styles.footerList}>
            <li><Phone size={18} aria-hidden="true" /><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
            <li><Mail size={18} aria-hidden="true" /><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><MapPin size={18} aria-hidden="true" /><span>{CONTACT.address}</span></li>
            <li><Clock size={18} aria-hidden="true" /><span>{CONTACT.hours.map((line) => <span key={line} className={styles.line}>{line}</span>)}</span></li>
            <li><a href={CONTACT.facebook} target="_blank" rel="noreferrer">Facebook MindTech Nha Trang</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
