import Link from 'next/link';
import { CourseGrid } from '../../components/course-card.jsx';
import { ApiDownNotice, Notice } from '../../components/notice.jsx';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import styles from '../../components/page.module.css';
import { PageHero, TrialCta } from '../../components/sections.jsx';
import { Picture } from '../../components/picture.jsx';
import { TRIAL_HREF } from '../../lib/content.js';
import { groupCourses } from '../../lib/group-courses.js';
import { listHref, readListParams } from '../../lib/list-params.js';
import { getCourses, getSite } from '../../lib/public-api.js';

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
  const [result, { courses, general }] = await Promise.all([getCourses({ ...params, pageSize: 100 }), getSite()]);
  const groups = result.status === 'ok' ? groupCourses(result.data) : [];
  const active = groups.find(({ name }) => name === params.group);
  const shown = active ? [active] : groups;
  return (
    <>
      <PageHero title={courses.title} lead={courses.lead} image={<Picture name={courses.image} eager />}>
        <Link href={TRIAL_HREF} className={`${styles.button} ${styles.gold}`}>Đăng ký học thử</Link>
        <Link href="/lo-trinh" className={`${styles.button} ${styles.onDark}`}>Xem lộ trình học</Link>
      </PageHero>
      <section className={`${styles.band} ${styles.tinted}`} aria-label="Danh sách khóa học">
        <div className={`${styles.inner} ${styles.stack}`}>
          <form action="/khoa-hoc" role="search" className={styles.search}>
            <label className={styles.field}>
              Tìm theo tên hoặc mã khóa học
              <input type="search" name="q" defaultValue={params.q} maxLength={100} className={styles.input} />
            </label>
            <button type="submit" className={`${styles.button} ${styles.primary}`}>Tìm</button>
          </form>
          {groups.length > 1 && (
            <nav aria-label="Nhóm khóa học" className={styles.filters}>
              <Link href={listHref({ q: params.q })} className={styles.filter} aria-current={active ? undefined : 'true'}>Tất cả</Link>
              {groups.map(({ name }) => (
                <Link key={name} href={listHref({ q: params.q, group: name })} className={styles.filter} aria-current={active?.name === name ? 'true' : undefined}>{name}</Link>
              ))}
            </nav>
          )}
          {result.status !== 'ok' ? (
            <ApiDownNotice />
          ) : result.data.length === 0 ? (
            <Notice title={params.q ? 'Không tìm thấy khóa học phù hợp' : 'Danh sách đang được cập nhật'}>{params.q ? 'Thử tìm bằng từ khóa khác.' : 'Các khóa học sẽ sớm có tại đây.'}</Notice>
          ) : (
            <>
              {shown.map(({ name, items }) => (
                <section key={name} aria-label={name}>
                  <h2 className={styles.groupTitle}>{name}</h2>
                  <CourseGrid courses={items} />
                </section>
              ))}
              <Pagination meta={result.meta} q={params.q} />
            </>
          )}
        </div>
      </section>
      <ExtraBlocks blocks={courses.blocks} />
      <TrialCta content={general} />
    </>
  );
}
