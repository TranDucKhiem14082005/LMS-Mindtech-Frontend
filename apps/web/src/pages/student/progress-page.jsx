import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { LessonProgressBar } from '../../components/progress-bar.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listCourses } from '../../features/courses/api/courses-api.js';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import styles from './student-pages.module.css';

export function ProgressPage() {
  const { params, setParam } = useListParams();
  const query = useListQuery(['courses', 'list'], { ...params, sort: 'name' }, listCourses);
  return (
    <>
      <PageHeader title="Kết quả của em" />
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<EmptyState title="Em chưa có khóa học nào">Trung tâm sẽ mở khóa học cho em.</EmptyState>}>
        {({ data, meta }) => (
          <>
            <ul className={styles.stack}>
              {data.map((course) => (
                <li key={course.id} className={styles.course}>
                  <h2 className={styles.name}>{course.name}</h2>
                  <LessonProgressBar progress={course.progress} label={`Tiến trình khóa ${course.name}`} showPercent />
                  <p>
                    Đã mở {course.progress.openedLessons} bài, chưa mở {course.progress.totalLessons - course.progress.openedLessons} bài.
                  </p>
                  <div>
                    <ButtonLink to={`/student/courses/${course.id}/progress`} aria-label={`Xem kết quả từng bài khóa ${course.name}`}>
                      Xem kết quả từng bài
                    </ButtonLink>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination meta={meta} unit="khóa học" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
    </>
  );
}
