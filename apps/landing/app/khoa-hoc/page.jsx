import Link from 'next/link';
import { CourseGrid } from '../../components/course-card.jsx';
import { ExtraBlocks } from '../../components/extra-blocks.jsx';
import { ApiDownNotice, Notice } from '../../components/notice.jsx';
import { PageSections } from '../../components/page-sections.jsx';
import styles from '../../components/page.module.css';
import { PageHero, TrialCta } from '../../components/sections.jsx';
import { Picture } from '../../components/picture.jsx';
import { groupCourses } from '../../lib/group-courses.js';
import { t } from '../../lib/language.js';
import { listHref, readListParams } from '../../lib/list-params.js';
import { pageMetadata } from '../../lib/page-metadata.js';
import { getCourses, getSite } from '../../lib/public-api.js';

export async function generateMetadata() {
  const { courses, general } = await getSite();
  return pageMetadata(courses, general);
}

function Pagination({ meta, q }) {
  const totalPages = Math.ceil(meta.total / meta.pageSize);
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={t('Phân trang')} className={styles.pagination}>
      {meta.page > 1 && (
        <Link href={listHref({ page: meta.page - 1, q })} className={styles.button}>
          {t('Trước')}
        </Link>
      )}
      <span>{t('Trang {page}/{totalPages}', { page: meta.page, totalPages })}</span>
      {meta.page < totalPages && (
        <Link href={listHref({ page: meta.page + 1, q })} className={styles.button}>
          {t('Sau')}
        </Link>
      )}
    </nav>
  );
}

function CourseList({ result, params, labels }) {
  if (result.status !== 'ok') return <ApiDownNotice />;
  if (result.data.length === 0) {
    return params.q ? <Notice title={labels.notFoundTitle}>{labels.notFoundText}</Notice> : <Notice title={labels.emptyTitle}>{labels.emptyText}</Notice>;
  }
  const groups = groupCourses(result.data);
  const active = groups.find(({ name }) => name === params.group);
  return (
    <>
      {groups.length > 1 && (
        <nav aria-label={t('Nhóm khóa học')} className={styles.filters}>
          <Link href={listHref({ q: params.q })} className={styles.filter} aria-current={active ? undefined : 'true'}>{labels.allLabel}</Link>
          {groups.map(({ name }) => (
            <Link key={name} href={listHref({ q: params.q, group: name })} className={styles.filter} aria-current={active?.name === name ? 'true' : undefined}>{name}</Link>
          ))}
        </nav>
      )}
      {(active ? [active] : groups).map(({ name, items }) => (
        <section key={name} aria-label={name}>
          <h2 className={styles.groupTitle}>{name}</h2>
          <CourseGrid courses={items} moreLabel={labels.moreLabel} />
        </section>
      ))}
      <Pagination meta={result.meta} q={params.q} />
    </>
  );
}

export default async function CoursesPage({ searchParams }) {
  const params = readListParams(searchParams);
  const [result, { courses, general }] = await Promise.all([getCourses({ ...params, pageSize: 100 }), getSite()]);
  const views = {
    list: ({ tone }) => (
      <section className={`${styles.band} ${tone ? styles[tone] : ''}`} aria-label={courses.title}>
        <div className={`${styles.inner} ${styles.stack}`}>
          <form action="/khoa-hoc" role="search" className={styles.search}>
            <label className={styles.field}>
              {courses.searchLabel}
              <input type="search" name="q" defaultValue={params.q} maxLength={100} className={styles.input} />
            </label>
            <button type="submit" className={`${styles.button} ${styles.primary}`}>{courses.searchButton}</button>
          </form>
          <CourseList result={result} params={params} labels={courses} />
        </div>
      </section>
    ),
    blocks: courses.blocks.length > 0 && (({ tone }) => <ExtraBlocks blocks={courses.blocks} tone={tone} />),
    cta: () => <TrialCta content={general} />,
  };
  return (
    <>
      <PageHero title={courses.title} lead={courses.lead} image={courses.image && <Picture name={courses.image} eager />} buttons={courses.buttons} />
      <PageSections sections={courses.sections} views={views} startTone="tinted" />
    </>
  );
}
