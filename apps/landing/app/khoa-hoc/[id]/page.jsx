import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CourseImage } from '../../../components/course-image.jsx';
import { ApiDownNotice } from '../../../components/notice.jsx';
import styles from '../../../components/page.module.css';
import { APP_URL } from '../../../lib/config.js';
import { getCourse } from '../../../lib/public-api.js';

const PARTS = [
  ['objectives', 'Mục tiêu đào tạo'],
  ['audience', 'Đối tượng phù hợp'],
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
  const result = await getCourse(params.id);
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
  return (
    <>
      <section className={`${styles.band} ${styles.cool}`}>
        <div className={styles.inner}>
          <Link href="/khoa-hoc" className={styles.back}>
            Tất cả khóa học
          </Link>
          <div className={styles.courseHero}>
            <div>
              <h1 className={styles.pageTitle}>{course.name}</h1>
              <p className={styles.meta}>{[course.code, course.category, `${course.lessonCount} bài học`].filter(Boolean).join(' - ')}</p>
              {course.description && <p className={styles.text}>{course.description}</p>}
              <div className={styles.actions}>
                <a href={APP_URL} className={`${styles.button} ${styles.primary}`}>
                  Đăng nhập để học
                </a>
              </div>
            </div>
            <CourseImage course={course} />
          </div>
        </div>
      </section>
      {parts.map(([key, label], index) => (
        <section key={key} className={`${styles.band} ${index % 2 === 1 ? styles.warm : ''}`}>
          <div className={styles.inner}>
            <h2 className={styles.title}>{label}</h2>
            <p className={styles.text}>{course[key]}</p>
          </div>
        </section>
      ))}
    </>
  );
}
