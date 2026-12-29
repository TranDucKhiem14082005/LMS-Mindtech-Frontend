import Link from 'next/link';
import { BookOpen, CirclePlay, ClipboardCheck } from 'lucide-react';
import { CourseGrid } from '../components/course-card.jsx';
import { ApiDownNotice, Notice } from '../components/notice.jsx';
import styles from '../components/page.module.css';
import { APP_URL } from '../lib/config.js';
import { getCourses } from '../lib/public-api.js';

export const dynamic = 'force-dynamic';

const POINTS = [
  { icon: BookOpen, title: 'Học theo lộ trình', text: 'Mỗi khóa học là một danh sách bài theo thứ tự. Học sinh luôn biết mình đang ở đâu.' },
  { icon: CirclePlay, title: 'Giáo viên mở từng bài', text: 'Bài học được mở khi đến lượt, có văn bản, hình ảnh, video và hướng dẫn thực hành.' },
  { icon: ClipboardCheck, title: 'Ôn tập sau mỗi bài', text: 'Làm câu hỏi, xem kết quả ngay và làm lại bao nhiêu lần cũng được.' },
];

export default async function HomePage() {
  const result = await getCourses({ pageSize: 6 });
  return (
    <>
      <section className={`${styles.band} ${styles.hero} ${styles.cool}`}>
        <div className={styles.inner}>
          <h1 className={styles.heroTitle}>Học công nghệ, lập trình và Robotics cùng MindTech</h1>
          <p className={styles.lead}>MindTech Robotics LMS là nơi học sinh của Trung tâm Giáo dục Công nghệ MindTech xem bài học, thực hành và ôn tập trực tuyến.</p>
          <div className={styles.actions}>
            <a href={APP_URL} className={`${styles.button} ${styles.primary}`}>
              Vào học
            </a>
            <Link href="/khoa-hoc" className={styles.button}>
              Xem khóa học
            </Link>
          </div>
        </div>
      </section>
      <section className={`${styles.band} ${styles.warm}`} aria-labelledby="cach-hoc">
        <div className={`${styles.inner} ${styles.stack}`}>
          <h2 id="cach-hoc" className={styles.title}>
            Cách học trên hệ thống
          </h2>
          <ul className={styles.points}>
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className={styles.point}>
                <span className={styles.circle}>
                  <Icon size={28} aria-hidden="true" />
                </span>
                <h3 className={styles.pointTitle}>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={styles.band} aria-labelledby="khoa-hoc">
        <div className={`${styles.inner} ${styles.stack}`}>
          <h2 id="khoa-hoc" className={styles.title}>
            Khóa học
          </h2>
          {result.status !== 'ok' ? (
            <ApiDownNotice />
          ) : result.data.length === 0 ? (
            <Notice title="Danh sách đang được cập nhật">Các khóa học sẽ sớm có tại đây.</Notice>
          ) : (
            <>
              <CourseGrid courses={result.data} />
              {result.meta.total > result.data.length && (
                <Link href="/khoa-hoc" className={styles.button}>
                  Xem tất cả {result.meta.total} khóa học
                </Link>
              )}
            </>
          )}
        </div>
      </section>
      <section className={`${styles.band} ${styles.warm}`} aria-labelledby="tai-khoan">
        <div className={styles.inner}>
          <h2 id="tai-khoan" className={styles.title}>
            Đã có tài khoản?
          </h2>
          <p className={styles.lead}>Dùng tài khoản do trung tâm cấp để vào khóa học của mình.</p>
          <div className={styles.actions}>
            <a href={APP_URL} className={styles.button}>
              Đăng nhập
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
