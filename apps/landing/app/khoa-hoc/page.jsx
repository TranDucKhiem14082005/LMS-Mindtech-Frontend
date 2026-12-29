import Link from 'next/link';
import { CourseGrid } from '../../components/course-card.jsx';
import { ApiDownNotice, Notice } from '../../components/notice.jsx';
import styles from '../../components/page.module.css';
import { listHref, readListParams } from '../../lib/list-params.js';
import { getCourses } from '../../lib/public-api.js';

export const metadata = {
  title: 'Khóa học',
  description: 'Danh sách khóa học công nghệ, lập trình và Robotics tại MindTech.',
};

function Pagination({ meta, q }) {
  const totalPages = Math.ceil(meta.total / meta.pageSize);
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className={styles.pagination}>
      {meta.page > 1 && (
        <Link href={listHref({ page: meta.page - 1, q })} className={styles.button}>
          Trước
        </Link>
      )}
      <span>
        Trang {meta.page}/{totalPages}
      </span>
      {meta.page < totalPages && (
        <Link href={listHref({ page: meta.page + 1, q })} className={styles.button}>
          Sau
        </Link>
      )}
    </nav>
  );
}

export default async function CoursesPage({ searchParams }) {
  const params = readListParams(searchParams);
  const result = await getCourses(params);
  return (
    <section className={styles.band}>
      <div className={`${styles.inner} ${styles.stack}`}>
        <h1 className={styles.pageTitle}>Khóa học</h1>
        <form action="/khoa-hoc" role="search" className={styles.search}>
          <label className={styles.field}>
            Tìm theo tên hoặc mã khóa học
            <input type="search" name="q" defaultValue={params.q} maxLength={100} className={styles.input} />
          </label>
          <button type="submit" className={styles.button}>
            Tìm
          </button>
        </form>
        {result.status !== 'ok' ? (
          <ApiDownNotice />
        ) : result.data.length === 0 ? (
          <Notice title={params.q ? 'Không tìm thấy khóa học phù hợp' : 'Danh sách đang được cập nhật'}>{params.q ? 'Thử tìm bằng từ khóa khác.' : 'Các khóa học sẽ sớm có tại đây.'}</Notice>
        ) : (
          <>
            <h2 className="sr-only">Danh sách khóa học</h2>
            <CourseGrid courses={result.data} />
            <Pagination meta={result.meta} q={params.q} />
          </>
        )}
      </div>
    </section>
  );
}
