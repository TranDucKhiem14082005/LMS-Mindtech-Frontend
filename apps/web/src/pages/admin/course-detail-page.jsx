import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { StatusBadge } from '../../components/badge.jsx';
import { Button, ButtonLink } from '../../components/button.jsx';
import { ExportButton } from '../../components/export-button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { CourseTeachers } from '../../features/courses/components/course-teachers.jsx';
import { DeleteCourseDialog } from '../../features/courses/components/delete-course-dialog.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { EnrollmentList } from '../../features/enrollments/components/enrollment-list.jsx';
import { AdminRoadmap } from '../../features/lessons/components/admin-roadmap.jsx';
import { exportLessonStats } from '../../features/progress/api/progress-api.js';
import { LessonStatsTable } from '../../features/progress/components/lesson-stats-table.jsx';
import { StudentProgressList } from '../../features/progress/components/student-progress-list.jsx';
import { COURSE_STATUS } from '../../utils/labels.js';

const TABS = [
  { id: 'lessons', text: 'Lộ trình' },
  { id: 'teachers', text: 'Giáo viên' },
  { id: 'students', text: 'Học sinh' },
  { id: 'stats', text: 'Thống kê' },
];

function StudentsTab({ course }) {
  const [isCreating, setIsCreating] = useState(false);
  return (
    <>
      <Section
        title="Đăng ký và cấp quyền"
        actions={
          <Button variant="primary" icon={UserPlus} onClick={() => setIsCreating(true)}>
            Ghi nhận đăng ký
          </Button>
        }
      >
        <EnrollmentList courseId={course.id} prefix="dk_" />
      </Section>
      <Section title="Tiến trình học tập">
        <StudentProgressList courseId={course.id} basePath={`/admin/courses/${course.id}/students`} isAdmin />
      </Section>
      {isCreating && <CreateEnrollmentDialog course={course} onClose={() => setIsCreating(false)} />}
    </>
  );
}

export function CourseDetailPage() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const query = useCourse(courseId);
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const tab = TABS.find(({ id }) => id === searchParams.get('tab'))?.id ?? 'lessons';

  return (
    <QueryView query={query}>
      {(course) => (
        <>
          <PageHeader
            title={course.name}
            backTo="/admin/courses"
            backLabel="Khóa học"
            meta={
              <>
                <span>{course.code}</span>
                <StatusBadge map={COURSE_STATUS} value={course.status} />
                <span>{course.isPublic ? 'Công khai' : 'Không công khai'}</span>
                <span>
                  {course.studentCount} học sinh, đã mở {course.openedLessonCount}/{course.lessonCount} bài
                </span>
              </>
            }
          >
            <ButtonLink to={`/admin/courses/${courseId}/edit`} icon={Pencil}>
              Sửa thông tin
            </ButtonLink>
            <Button icon={Trash2} onClick={() => setIsDeleting(true)}>
              Xóa khóa học
            </Button>
          </PageHeader>
          <TabNav label="Nội dung khóa học" tabs={TABS} current={tab} />
          {tab === 'lessons' && <AdminRoadmap courseId={courseId} />}
          {tab === 'teachers' && <CourseTeachers courseId={courseId} />}
          {tab === 'students' && <StudentsTab course={course} />}
          {tab === 'stats' && (
            <Section
              title="Kết quả theo bài học"
              description="Tính trên học sinh đang có quyền vào khóa."
              actions={<ExportButton fallbackName="ket-qua-theo-bai.csv" fetchFile={() => exportLessonStats(courseId)} />}
            >
              <LessonStatsTable courseId={courseId} />
            </Section>
          )}
          {isDeleting && <DeleteCourseDialog course={course} onDeleted={() => navigate('/admin/courses', { replace: true })} onClose={() => setIsDeleting(false)} />}
        </>
      )}
    </QueryView>
  );
}
