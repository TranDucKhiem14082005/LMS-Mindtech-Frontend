import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, Trash2, UserPlus } from 'lucide-react';
import { ActionMenu } from '../../components/action-menu.jsx';
import { Alert } from '../../components/alert.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button, ButtonLink } from '../../components/button.jsx';
import { DetailList } from '../../components/detail-list.jsx';
import { ExportButton } from '../../components/export-button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { CourseClasses } from '../../features/classes/components/course-classes.jsx';
import { StudentRowActions } from '../../features/classes/components/student-row-actions.jsx';
import { CourseCurriculum, hasCurriculum } from '../../features/courses/components/course-curriculum.jsx';
import { partsOf } from '../../features/courses/components/course-info.jsx';
import { CourseTeachers } from '../../features/courses/components/course-teachers.jsx';
import { CourseViewDialog } from '../../features/courses/components/course-view-dialog.jsx';
import { DeleteCourseDialog } from '../../features/courses/components/delete-course-dialog.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { EnrollmentList } from '../../features/enrollments/components/enrollment-list.jsx';
import { AdminRoadmap } from '../../features/lessons/components/admin-roadmap.jsx';
import { exportLessonStats } from '../../features/progress/api/progress-api.js';
import { LessonStatsTable } from '../../features/progress/components/lesson-stats-table.jsx';
import { StudentProgressList } from '../../features/progress/components/student-progress-list.jsx';
import { t } from '../../i18n/i18n.js';
import { formatGrades, formatLength } from '../../utils/format.js';
import { COURSE_LEVEL, COURSE_STATUS } from '../../utils/labels.js';
import styles from './course-detail-page.module.css';

const tabsOf = ({ classCount, lessonCount, studentCount }) => [
  { id: 'classes', text: t('Lớp học'), count: classCount },
  { id: 'lessons', text: t('Lộ trình'), count: lessonCount },
  { id: 'students', text: t('Học sinh', { context: 'many' }), count: studentCount },
  { id: 'teachers', text: t('Giáo viên', { context: 'many' }) },
  { id: 'stats', text: t('Thống kê') },
  { id: 'intro', text: t('Giới thiệu') },
];

function CourseMeta({ course }) {
  const grades = formatGrades(course);
  const length = formatLength(course);
  return (
    <>
      <span>{course.code}</span>
      <StatusBadge map={COURSE_STATUS} value={course.status} />
      {course.level && <StatusBadge map={COURSE_LEVEL} value={course.level} />}
      {grades && <span>{grades}</span>}
      {length && <span>{length}</span>}
      {course.program && <span>{course.program.name}</span>}
      {course.previous && <span>{t('Học sau: {name}', { name: course.previous.name })}</span>}
    </>
  );
}

function StudentsTab({ course }) {
  const [isCreating, setIsCreating] = useState(false);
  return (
    <>
      <Section
        title={t('Học sinh đang học')}
        actions={
          <Button variant="primary" icon={UserPlus} onClick={() => setIsCreating(true)}>
            {t('Thêm học sinh')}
          </Button>
        }
      >
        <StudentProgressList courseId={course.id} basePath={`/admin/courses/${course.id}/students`} isAdmin renderActions={(row) => <StudentRowActions row={row} course={course} />} />
      </Section>
      <Section title={t('Đăng ký và cấp quyền')} description={t('Gồm cả đăng ký đang chờ, đã hủy và đã thu hồi quyền.')}>
        <EnrollmentList courseId={course.id} prefix="dk_" />
      </Section>
      {isCreating && <CreateEnrollmentDialog course={course} onClose={() => setIsCreating(false)} />}
    </>
  );
}

function IntroTab({ course }) {
  const parts = partsOf(course);
  const isStructured = hasCurriculum(course);
  return (
    <Section title={t('Giới thiệu khóa học')} description={course.isPublic ? t('Đang công khai trên trang giới thiệu khi khóa hoạt động.') : t('Chưa công khai trên trang giới thiệu.')}>
      {parts.length === 0 && !isStructured && <EmptyState title={t('Chưa có phần giới thiệu')}>{t('Bấm Sửa thông tin để viết mô tả, mục tiêu và khung chương trình.')}</EmptyState>}
      <div className={styles.intro}>
        {parts.length > 0 && <DetailList items={parts} />}
        {isStructured && <CourseCurriculum course={course} />}
      </div>
    </Section>
  );
}

export function CourseDetailPage() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const query = useCourse(courseId);
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  return (
    <QueryView query={query}>
      {(course) => {
        const tabs = tabsOf(course);
        const tab = tabs.find(({ id }) => id === searchParams.get('tab'))?.id ?? 'classes';
        return (
          <>
            <PageHeader title={course.name} backTo="/admin/courses" backLabel={t('Khóa học')} meta={<CourseMeta course={course} />}>
              <ButtonLink to={`/admin/courses/${courseId}/edit`} icon={Pencil}>
                {t('Sửa thông tin')}
              </ButtonLink>
              <ActionMenu
                label={t('Thao tác: {name}', { name: course.name })}
                items={[
                  { label: t('Xem nhanh'), icon: Eye, onSelect: () => setDialog('view') },
                  { label: t('Xóa khóa học'), icon: Trash2, danger: true, onSelect: () => setDialog('delete') },
                ]}
              />
            </PageHeader>
            <TabNav label={t('Nội dung khóa học')} tabs={tabs} current={tab} />
            {tab === 'classes' && course.status !== 'active' && (
              <Alert tone="warning" className={styles.notice}>
                {t('Khóa {label} nên học sinh không vào học được.', { label: COURSE_STATUS[course.status].label.toLowerCase() })}
              </Alert>
            )}
            {tab === 'classes' && <CourseClasses course={course} />}
            {tab === 'lessons' && <AdminRoadmap courseId={courseId} classCount={course.classCount} />}
            {tab === 'teachers' && <CourseTeachers courseId={courseId} />}
            {tab === 'students' && <StudentsTab course={course} />}
            {tab === 'stats' && (
              <Section
                title={t('Kết quả theo bài học')}
                description={t('Tính trên học sinh đang có quyền vào khóa.')}
                actions={<ExportButton fallbackName="ket-qua-theo-bai.csv" fetchFile={() => exportLessonStats(courseId)} />}
              >
                <LessonStatsTable courseId={courseId} />
              </Section>
            )}
            {tab === 'intro' && <IntroTab course={course} />}
            {dialog === 'view' && <CourseViewDialog course={course} onClose={close} />}
            {dialog === 'delete' && <DeleteCourseDialog course={course} onDeleted={() => navigate('/admin/courses', { replace: true })} onClose={close} />}
          </>
        );
      }}
    </QueryView>
  );
}
