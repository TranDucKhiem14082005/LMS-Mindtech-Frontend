import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { LessonProgressBar } from '../../components/progress-bar.jsx';
import { QueryView } from '../../components/states.jsx';
import { listCourses } from '../../features/courses/api/courses-api.js';
import { NoCourses } from '../../features/courses/components/no-courses.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import styles from './student-pages.module.css';
import { t } from '../../i18n/i18n.js';

export function ProgressPage() {
  const { params, setParam } = useListParams();
  const query = useListQuery(['courses', 'list'], { ...params, sort: 'name' }, listCourses);
  return (
    <>
      <PageHeader title={t('Kết quả của em')} />
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<NoCourses />}>
        {({ data, meta }) => (
          <>
            <ul className={styles.stack}>
              {data.map((course) => (
                <li key={course.id} className={styles.course}>
                  <h2 className={styles.name}>{course.name}</h2>
                  <LessonProgressBar progress={course.progress} label={t('Tiến trình khóa {name}', { name: course.name })} showPercent />
                  <p>
                    {t('Đã mở {openedLessons} bài, chưa mở {totalLessons} bài.', { openedLessons: course.progress.openedLessons, totalLessons: course.progress.totalLessons - course.progress.openedLessons })}
                  </p>
                  <div>
                    <ButtonLink to={`/student/courses/${course.id}/progress`} aria-label={t('Xem kết quả từng bài khóa {name}', { name: course.name })}>
                      {t('Xem kết quả từng bài')}
                    </ButtonLink>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination meta={meta} unit={t('khóa học')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
