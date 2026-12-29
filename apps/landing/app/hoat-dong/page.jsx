import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { Band, PageHero, TrialCta } from '../../components/sections.jsx';
import { CONTACT, EVENTS } from '../../lib/content.js';

export const metadata = { title: 'Hoạt động', description: 'Các buổi trải nghiệm, workshop và sự kiện công nghệ dành cho học sinh tại MindTech.' };

export default function ActivitiesPage() {
  return (
    <>
      <PageHero title="Hoạt động tại MindTech" lead="Những giờ học sáng tạo, các hoạt động trải nghiệm và những khoảnh khắc đáng nhớ của học sinh." image={<Picture name="workshop" eager />}>
        <a href={CONTACT.facebook} target="_blank" rel="noreferrer" className={`${styles.button} ${styles.gold}`}>Xem thêm trên Facebook</a>
        <Link href="/khoa-hoc" className={`${styles.button} ${styles.onDark}`}>Xem các khóa học</Link>
      </PageHero>
      <Band id="su-kien" title="Sự kiện nổi bật" lead="Những buổi trải nghiệm, workshop và sự kiện công nghệ dành cho học sinh.">
        <ul className={styles.twoColumns}>
          {EVENTS.map(({ date, title, image, text }) => (
            <li key={title} className={styles.program}>
              <Picture name={image} className={styles.programImage} />
              <div className={styles.programBody}>
                <p className={styles.date}><CalendarDays size={18} aria-hidden="true" />{date}</p>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>
      <TrialCta title="Cùng con khám phá công nghệ tại MindTech" text="Đăng ký lớp học trải nghiệm để con được trực tiếp lập trình, sáng tạo và làm quen với Robotics." />
    </>
  );
}
