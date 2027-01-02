import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert } from '../../components/alert.jsx';
import { Button } from '../../components/button.jsx';
import { FilterBar, SearchField } from '../../components/filter-bar.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listPublicCourses } from '../../features/courses/api/courses-api.js';
import { CourseCard, CourseGrid } from '../../features/courses/components/course-card.jsx';
import { CourseIntroDialog } from '../../features/courses/components/course-intro-dialog.jsx';
import { listMyEnrollments } from '../../features/enrollments/api/enrollments-api.js';
import { MyEnrollmentStatus, RequestEnrollment } from '../../features/enrollments/components/request-enrollment.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { t } from '../../i18n/i18n.js';
import { formatDate, formatGrades, formatLength } from '../../utils/format.js';
import { ClassLine } from './class-line.jsx';
import styles from './student-pages.module.css';

function MyRequests({ query }) {
  return (
    <Section title={t('Yêu cầu của em')}>
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<p>{t('Em chưa gửi yêu cầu nào.')}</p>}>
        {(items) => (
          <ul className={styles.results}>
            {items.map(({ id, status, course, class: courseClass, transferredTo, updatedAt }) => (
              <li key={id} className={styles.result}>
                <div className={styles.resultMain}>
                  <strong>{course.name}</strong>
                  {status === 'granted' && <ClassLine courseClass={courseClass} />}
                  <p className={styles.muted}>{t('Cập nhật {updatedAt}', { updatedAt: formatDate(updatedAt) })}</p>
                </div>
                <MyEnrollmentStatus status={status} transferredTo={transferredTo} />
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Section>
  );
}

export function CourseRegisterPage() {
  const { params, setParam } = useListParams({ q: '' });
  const [introOf, setIntroOf] = useState(null);
  const courses = useListQuery(['public-courses'], params, listPublicCourses);
  const enrollments = useQuery({ queryKey: ['my-enrollments'], queryFn: ({ signal }) => listMyEnrollments(signal) });
  const enrollmentOf = (courseId) => enrollments.data.find(({ course }) => course.id === courseId);

  return (
    <>
      <PageHeader title={t('Đăng ký khóa học')} backTo="/student/courses" backLabel={t('Khóa học của em')} />
      <div className={styles.progress}>
        <Alert>{t('Em chọn khóa học rồi gửi yêu cầu. Gửi xong em chưa vào học ngay được, phải chờ trung tâm cấp quyền.')}</Alert>
      </div>
      <Section title={t('Chọn khóa học')}>
        <FilterBar label={t('Tìm khóa học')}>
          <SearchField label={t('Tìm khóa học')} placeholder={t('Tên khóa học')} value={params.q} onChange={(value) => setParam('q', value)} />
        </FilterBar>
        <QueryView
          query={courses}
          isEmpty={({ data }) => data.length === 0}
          empty={<EmptyState title={params.q ? t('Không tìm thấy khóa học') : t('Chưa có khóa học để đăng ký')}>{params.q ? t('Em thử tìm bằng tên khác nhé.') : t('Em quay lại sau nhé.')}</EmptyState>}
        >
          {({ data, meta }) => (
            <>
              <CourseGrid>
                {data.map((course) => (
                  <CourseCard key={course.id} course={course} isPublic>
                    <p>{[formatGrades(course), formatLength(course) || t('{lessonCount} bài học', { lessonCount: course.lessonCount })].filter(Boolean).join(' - ')}</p>
                    <Button onClick={() => setIntroOf(course)} aria-label={t('Xem giới thiệu khóa {name}', { name: course.name })}>
                      {t('Xem giới thiệu')}
                    </Button>
                    {enrollments.data && <RequestEnrollment course={course} enrollment={enrollmentOf(course.id)} />}
                  </CourseCard>
                ))}
              </CourseGrid>
              <Pagination meta={meta} unit={t('khóa học')} onChange={(page) => setParam('page', page)} />
            </>
          )}
        </QueryView>
      </Section>
      <MyRequests query={enrollments} />
      {introOf && <CourseIntroDialog course={introOf} onClose={() => setIntroOf(null)} />}
    </>
  );
}
