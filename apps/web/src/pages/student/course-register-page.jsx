import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert } from '../../components/alert.jsx';
import { StatusBadge } from '../../components/badge.jsx';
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
import { RequestEnrollment } from '../../features/enrollments/components/request-enrollment.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDate } from '../../utils/format.js';
import { MY_ENROLLMENT_STATUS } from '../../utils/labels.js';
import styles from './student-pages.module.css';

function MyRequests({ query }) {
  return (
    <Section title="Yêu cầu của em">
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<p>Em chưa gửi yêu cầu nào.</p>}>
        {(items) => (
          <ul className={styles.results}>
            {items.map(({ id, status, course, updatedAt }) => (
              <li key={id} className={styles.result}>
                <div className={styles.resultMain}>
                  <strong>{course.name}</strong>
                  <p className={styles.muted}>Cập nhật {formatDate(updatedAt)}</p>
                </div>
                <StatusBadge map={MY_ENROLLMENT_STATUS} value={status} />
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
  const statusOf = (courseId) => enrollments.data.find(({ course }) => course.id === courseId)?.status;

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
                    <p>{course.lessonCount} bài học</p>
                    <Button onClick={() => setIntroOf(course)} aria-label={`Xem giới thiệu khóa ${course.name}`}>
                      Xem giới thiệu
                    </Button>
                    {enrollments.data && <RequestEnrollment course={course} status={statusOf(course.id)} />}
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
