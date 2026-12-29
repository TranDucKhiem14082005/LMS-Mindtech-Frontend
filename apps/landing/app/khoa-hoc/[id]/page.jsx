import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { CourseCurriculum, CourseFacts } from '../../../components/course-curriculum.jsx';
import { CourseImage } from '../../../components/course-image.jsx';
import { ApiDownNotice } from '../../../components/notice.jsx';
import styles from '../../../components/page.module.css';
import { PageHero, TrialCta } from '../../../components/sections.jsx';
import { APP_URL } from '../../../lib/config.js';
import { gradesOf, lengthOf, levelOf } from '../../../lib/group-courses.js';
import { getCourse, getSite } from '../../../lib/public-api.js';

const PARTS = [
  ['prerequisites', 'Yêu cầu đầu vào'],
  ['overview', 'Nội dung tổng quan'],
];

export async function generateMetadata({ params }) {
  const result = await getCourse(params.id);
  if (result.status !== 'ok') return { title: 'Khóa học' };
  const { name, description } = result.data;
  return { title: name, description: description ? description.slice(0, 160) : undefined };
}

export default async function CoursePage({ params }) {
  const [result, { general }] = await Promise.all([getCourse(params.id), getSite()]);
  if (result.status === 'not-found') notFound();
  if (result.status === 'error') {
    return (
      <section className={styles.band}>
        <div className={styles.inner}>
          <h1 className="sr-only">Khóa học</h1>
          <ApiDownNotice />
        </div>
      </section>
    );
  }

  const course = result.data;
  const parts = PARTS.filter(([key]) => course[key]);
  const hasFacts = Boolean(course.audience || course.objectives || course.sessionCount);
  const facts = [levelOf(course), gradesOf(course), lengthOf(course)].filter(Boolean);
  return (
    <>
      <div className={styles.crumb}>
        <div className={styles.inner}><Link href="/khoa-hoc" className={styles.back}><ChevronLeft size={20} aria-hidden="true" />Tất cả khóa học</Link></div>
      </div>
      <PageHero eyebrow={course.category} title={course.name} facts={facts} lead={course.description} image={<CourseImage course={course} />}>
        <Link href={`/lien-he?khoa=${course.id}#dang-ky-hoc-thu`} className={`${styles.button} ${styles.gold}`}>Đăng ký học thử</Link>
        <a href={APP_URL} className={`${styles.button} ${styles.onDark}`}>Đăng nhập để học</a>
      </PageHero>
      {(hasFacts || parts.length > 0) && (
        <section className={`${styles.band} ${styles.tinted}`} aria-label="Thông tin khóa học">
          <div className={`${styles.inner} ${styles.stack}`}>
            <CourseFacts course={course} />
            {parts.length > 0 && (
              <div className={styles.parts}>
                {parts.map(([key, label]) => (
                  <section key={key} className={styles.iconCard} aria-label={label}>
                    <h2 className={styles.cardTitle}>{label}</h2>
                    <p className={styles.text}>{course[key]}</p>
                  </section>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
      {course.curriculum && <CourseCurriculum curriculum={course.curriculum} />}
      <TrialCta content={general} />
    </>
  );
}
