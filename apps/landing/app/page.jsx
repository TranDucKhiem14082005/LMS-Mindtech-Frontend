import Link from 'next/link';
import { Lightbulb } from 'lucide-react';
import { CourseGrid } from '../components/course-card.jsx';
import { ApiDownNotice, Notice } from '../components/notice.jsx';
import { ExtraBlocks } from '../components/extra-blocks.jsx';
import styles from '../components/page.module.css';
import { Picture } from '../components/picture.jsx';
import { Band, IconCard, TrialCta } from '../components/sections.jsx';
import { APP_URL } from '../lib/config.js';
import { TRIAL_HREF } from '../lib/content.js';
import { pickFeatured } from '../lib/group-courses.js';
import { iconOf } from '../lib/icons.js';
import { getCourses, getSite } from '../lib/public-api.js';

function Strength({ icon, title }) {
  const Icon = iconOf(icon);
  return <li><Icon size={28} aria-hidden="true" />{title}</li>;
}

export default async function HomePage() {
  const [result, { home, general }] = await Promise.all([getCourses({ pageSize: 100 }), getSite()]);
  const featured = result.status === 'ok' ? pickFeatured(result.data, home.featured) : [];
  return (
    <>
      <section className={`${styles.hero} ${home.image === 'hero' ? '' : styles.heroPhoto}`}>
        <Picture name={home.image} className={styles.heroImage} eager />
        <div className={styles.inner}>
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>{home.title} {home.highlight && <span className={styles.mark}>{home.highlight}</span>}</h1>
            <p className={styles.lead}>{home.lead}</p>
            <div className={styles.actions}>
              <Link href={TRIAL_HREF} className={`${styles.button} ${styles.gold}`}>Đăng ký học thử</Link>
              <Link href="/lo-trinh" className={`${styles.button} ${styles.primary}`}>Xem lộ trình học</Link>
            </div>
          </div>
        </div>
      </section>
      {home.strengths.length > 0 && (
        <section className={styles.inner} aria-label="Điểm mạnh của MindTech">
          <ul className={styles.strengths}>{home.strengths.map((item, index) => <Strength key={index} {...item} />)}</ul>
        </section>
      )}
      {home.concerns.length > 0 && (
        <Band id="vi-sao" title={home.concernsTitle} lead={home.concernsLead}>
          <ul className={styles.twoColumns}>
            {home.concerns.map(({ icon, title, text, answer }, index) => (
              <IconCard key={index} icon={icon} title={title} footer={answer && <p className={styles.answer}><Lightbulb size={24} aria-hidden="true" />{answer}</p>}>{text}</IconCard>
            ))}
          </ul>
        </Band>
      )}
      <Band id="chuong-trinh" tone="tinted" title={home.programsTitle} lead={home.programsLead}>
        <ul className={styles.threeColumns}>
          {home.programs.map(({ name, tagline, image, text }, index) => (
            <li key={index} className={styles.program}>
              <Picture name={image} className={styles.programImage} />
              <div className={styles.programBody}>
                <h3 className={styles.cardTitle}><Link href={`/khoa-hoc?nhom=${encodeURIComponent(name)}`}>{name}</Link></h3>
                {tagline && <p className={styles.tagline}>{tagline}</p>}
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Band>
      <Band id="khoa-hoc" title={home.coursesTitle}>
        {result.status !== 'ok' ? (
          <ApiDownNotice />
        ) : result.data.length === 0 ? (
          <Notice title="Danh sách đang được cập nhật">Các khóa học sẽ sớm có tại đây.</Notice>
        ) : (
          <>
            <CourseGrid courses={featured} />
            {result.meta.total > featured.length && (
              <p className={styles.center}><Link href="/khoa-hoc" className={styles.button}>Xem tất cả {result.meta.total} khóa học</Link></p>
            )}
          </>
        )}
      </Band>
      <Band id="cach-hoc" tone="tinted" title={home.learningTitle} lead={home.learningLead}>
        <ul className={styles.threeColumns}>
          {home.learning.map(({ icon, title, text }, index) => <IconCard key={index} icon={icon} title={title}>{text}</IconCard>)}
        </ul>
        <p className={styles.center}><a href={APP_URL} className={`${styles.button} ${styles.primary}`}>Vào học</a></p>
      </Band>
      <ExtraBlocks blocks={home.blocks} />
      <TrialCta content={general} />
    </>
  );
}
