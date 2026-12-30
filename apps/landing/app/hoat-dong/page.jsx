import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { Notice } from '../../components/notice.jsx';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { Band, PageHero, TrialCta } from '../../components/sections.jsx';
import { getSite } from '../../lib/public-api.js';

export const metadata = { title: 'Hoạt động', description: 'Các buổi trải nghiệm, workshop và sự kiện công nghệ dành cho học sinh tại MindTech.' };

export default async function ActivitiesPage() {
  const { activities, general } = await getSite();
  return (
    <>
      <PageHero title={activities.title} lead={activities.lead} image={<Picture name={activities.image} eager />}>
        <a href={general.facebook} target="_blank" rel="noreferrer" className={`${styles.button} ${styles.gold}`}>Xem thêm trên Facebook</a>
        <Link href="/khoa-hoc" className={`${styles.button} ${styles.onDark}`}>Xem các khóa học</Link>
      </PageHero>
      <Band id="su-kien" title={activities.eventsTitle} lead={activities.eventsLead}>
        {activities.events.length === 0 && <Notice title="Chưa có sự kiện">Các hoạt động mới sẽ sớm có tại đây.</Notice>}
        <ul className={styles.twoColumns}>
          {activities.events.map(({ date, title, image, text }, index) => (
            <li key={index} className={styles.program}>
              <Picture name={image} className={styles.programImage} />
              <div className={styles.programBody}>
                <p className={styles.date}><CalendarDays size={18} aria-hidden="true" />{date}</p>
                <h3 className={styles.cardTitle}>{title}</h3>
                {text && <p>{text}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Band>
      <ExtraBlocks blocks={activities.blocks} tone="tinted" />
      <TrialCta content={activities} />
    </>
  );
}
