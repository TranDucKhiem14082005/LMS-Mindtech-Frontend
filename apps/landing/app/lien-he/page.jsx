import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import styles from '../../components/page.module.css';
import { TrialForm } from '../../components/trial-form.jsx';
import { phoneHref } from '../../lib/content.js';
import { iconOf } from '../../lib/icons.js';
import { getCourse, getSite } from '../../lib/public-api.js';

export const metadata = { title: 'Liên hệ và đăng ký học thử', description: 'Đăng ký học thử, nhận tư vấn lộ trình học tại MindTech Nha Trang.' };

function Branch({ name, address, phone, mapUrl }) {
  return (
    <li>
      <MapPin size={24} aria-hidden="true" />
      <div>
        <strong>{name}</strong>
        <span>{address}</span>
        {phone && <a href={phoneHref(phone)}>{phone}</a>}
        {mapUrl && <a href={mapUrl} target="_blank" rel="noreferrer" aria-label={`Mở bản đồ: ${name}`}>Mở bản đồ</a>}
      </div>
    </li>
  );
}

function Extra({ icon, title, text, link }) {
  const Icon = iconOf(icon);
  return (
    <li>
      <Icon size={24} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {link ? <a href={link} target="_blank" rel="noreferrer" className={styles.preLine}>{text || 'Xem thêm'}</a> : <span className={styles.preLine}>{text}</span>}
      </div>
    </li>
  );
}

export default async function ContactPage({ searchParams }) {
  const courseId = typeof searchParams.khoa === 'string' ? searchParams.khoa : null;
  const [{ contact, general }, result] = await Promise.all([getSite(), courseId ? getCourse(courseId) : null]);
  const course = result?.status === 'ok' ? { id: result.data.id, name: result.data.name } : null;
  return (
    <>
      <section className={`${styles.band} ${styles.tinted}`}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <h1 className={styles.pageTitle}>{contact.title}</h1>
            {contact.lead && <p className={styles.lead}>{contact.lead}</p>}
          </div>
          <div className={styles.contact}>
            <div className={styles.contactInfo}>
              <h2 className={styles.cardTitle}>Thông tin liên hệ</h2>
              <ul className={styles.contactList}>
                <li><Phone size={24} aria-hidden="true" /><div><strong>Điện thoại/Zalo</strong><a href={phoneHref(general.phone)}>{general.phone}</a></div></li>
                <li><Mail size={24} aria-hidden="true" /><div><strong>Email</strong><a href={`mailto:${general.email}`}>{general.email}</a></div></li>
                <li><Clock size={24} aria-hidden="true" /><div><strong>Giờ làm việc</strong>{general.hours.map((line) => <span key={line}>{line}</span>)}</div></li>
                <li><MapPin size={24} aria-hidden="true" /><div><strong>Địa chỉ</strong><span>{general.address}</span><a href={general.mapUrl} target="_blank" rel="noreferrer">Mở bản đồ</a></div></li>
                {general.branches.map((branch, index) => <Branch key={index} {...branch} />)}
                {general.extras.map((extra, index) => <Extra key={index} {...extra} />)}
              </ul>
            </div>
            <div id="dang-ky-hoc-thu" className={styles.formCard}>
              <h2 className={styles.cardTitle}>Đăng ký học thử</h2>
              <TrialForm course={course} phone={general.phone} />
            </div>
          </div>
        </div>
      </section>
      <ExtraBlocks blocks={contact.blocks} />
    </>
  );
}
