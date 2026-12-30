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
import { formatDate, formatGrades, formatLength } from '../../utils/format.js';
import { ClassLine } from './class-line.jsx';
import styles from './student-pages.module.css';

function MyRequests({ query }) {
  return (
    <Section title="Yêu cầu của em">
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<p>Em chưa gửi yêu cầu nào.</p>}>
        {(items) => (
          <ul className={styles.results}>
            {items.map(({ id, status, course, class: courseClass, transferredTo, updatedAt }) => (
              <li key={id} className={styles.result}>
                <div className={styles.resultMain}>
                  <strong>{course.name}</strong>
                  {status === 'granted' && <ClassLine courseClass={courseClass} />}
                  <p className={styles.muted}>Cập nhật {formatDate(updatedAt)}</p>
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
      <PageHeader title="Đăng ký khóa học" backTo="/student/courses" backLabel="Khóa học của em" />
      <div className={styles.progress}>
        <Alert>Em chọn khóa học rồi gửi yêu cầu. Gửi xong em chưa vào học ngay được, phải chờ trung tâm cấp quyền.</Alert>
      </div>
      <Section title="Chọn khóa học">
        <FilterBar label="Tìm khóa học">
          <SearchField label="Tìm khóa học" placeholder="Tên khóa học" value={params.q} onChange={(value) => setParam('q', value)} />
        </FilterBar>
        <QueryView
          query={courses}
          isEmpty={({ data }) => data.length === 0}
          empty={<EmptyState title={params.q ? 'Không tìm thấy khóa học' : 'Chưa có khóa học để đăng ký'}>{params.q ? 'Em thử tìm bằng tên khác nhé.' : 'Em quay lại sau nhé.'}</EmptyState>}
        >
          {({ data, meta }) => (
            <>
              <CourseGrid>
                {data.map((course) => (
                  <CourseCard key={course.id} course={course} isPublic>
                    <p>{[formatGrades(course), formatLength(course) || `${course.lessonCount} bài học`].filter(Boolean).join(' - ')}</p>
                    <Button onClick={() => setIntroOf(course)} aria-label={`Xem giới thiệu khóa ${course.name}`}>
                      Xem giới thiệu
                    </Button>
                    {enrollments.data && <RequestEnrollment course={course} enrollment={enrollmentOf(course.id)} />}
                  </CourseCard>
                ))}
              </CourseGrid>
              <Pagination meta={meta} unit="khóa học" onChange={(page) => setParam('page', page)} />
            </>
          )}
        </QueryView>
      </Section>
      <MyRequests query={enrollments} />
      {introOf && <CourseIntroDialog course={introOf} onClose={() => setIntroOf(null)} />}
    </>
  );
}
