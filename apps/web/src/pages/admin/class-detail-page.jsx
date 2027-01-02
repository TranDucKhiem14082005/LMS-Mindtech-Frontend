import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChartNoAxesColumn, CirclePlay, GraduationCap, UserPlus, Users } from 'lucide-react';
import { Alert } from '../../components/alert.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { DetailList } from '../../components/detail-list.jsx';
import { ExportButton } from '../../components/export-button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { StatGrid, StatTile } from '../../components/stat-tile.jsx';
import { QueryView } from '../../components/states.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { ClassActions } from '../../features/classes/components/class-actions.jsx';
import { StudentRowActions } from '../../features/classes/components/student-row-actions.jsx';
import { useClass } from '../../features/classes/hooks/use-classes.js';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { ClassSchedule } from '../../features/schedule/components/class-schedule.jsx';
import { LessonOpenView } from '../../features/lessons/components/lesson-open-view.jsx';
import { exportLessonStats } from '../../features/progress/api/progress-api.js';
import { LessonStatsTable } from '../../features/progress/components/lesson-stats-table.jsx';
import { StudentProgressList } from '../../features/progress/components/student-progress-list.jsx';
import { formatPercent, formatPeriod } from '../../utils/format.js';
import { CLASS_STATUS, identityOf } from '../../utils/labels.js';
import styles from './class-detail-page.module.css';

const teacherText = ({ fullName, ...teacher }) => [fullName, identityOf(teacher)].filter(Boolean).join(' - ');

function ClassOverview({ courseClass }) {
  const { teachers, studentCount, openedLessonCount, lessonCount, averageCompletionPercent, averageBestPercent, status, note } = courseClass;
  return (
    <div className={styles.overview}>
      {teachers.length === 0 && status !== 'finished' && (
        <Alert tone="warning">
          <strong>Lớp chưa có giáo viên.</strong> Bấm Sửa lớp để chọn giáo viên.
        </Alert>
      )}
      <div className={styles.stats}>
        <StatGrid>
          <StatTile icon={Users} label="Học sinh" value={studentCount} />
          <StatTile icon={CirclePlay} label="Bài đã mở" value={`${openedLessonCount}/${lessonCount}`} />
          <StatTile icon={GraduationCap} label="Hoàn thành TB" value={formatPercent(averageCompletionPercent)} />
          <StatTile icon={ChartNoAxesColumn} label="Điểm ôn tập TB" value={formatPercent(averageBestPercent)} />
        </StatGrid>
      </div>
      <DetailList
        items={[
          ['Giáo viên', teachers.length > 0 ? teachers.map(teacherText).join('\n') : 'Chưa có'],
          ['Thời gian', formatPeriod(courseClass)],
          ['Ghi chú', note],
        ]}
      />
    </div>
  );
}

function StudentsTab({ courseClass }) {
  const { course, status } = courseClass;
  const [isAdding, setIsAdding] = useState(false);
  const unassignedCount = useCourse(course.id).data?.unassignedCount ?? 0;
  const isFinished = status === 'finished';
  return (
    <Section
      title="Học sinh của lớp"
      description={isFinished ? 'Lớp đã kết thúc nên không nhận thêm học sinh.' : undefined}
      actions={
        !isFinished && (
          <Button variant="primary" icon={UserPlus} onClick={() => setIsAdding(true)}>
            Thêm học sinh
          </Button>
        )
      }
    >
      {!isFinished && unassignedCount > 0 && (
        <Alert className={styles.hint}>
          Khóa còn {unassignedCount} học sinh chưa xếp lớp. <Link to={`/admin/courses/${course.id}`}>Xếp lớp cho các em</Link>
        </Alert>
      )}
      <StudentProgressList
        courseId={course.id}
        classId={courseClass.id}
        basePath={`/admin/courses/${course.id}/students`}
        isAdmin
        renderActions={(row) => <StudentRowActions row={row} course={course} />}
      />
      {isAdding && <CreateEnrollmentDialog course={course} defaultClassId={courseClass.id} onClose={() => setIsAdding(false)} />}
    </Section>
  );
}

export function ClassDetailPage() {
  const { courseId, classId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = useClass(classId);
  const backTo = `/admin/courses/${courseId}`;

  return (
    <QueryView query={query}>
      {(courseClass) => {
        const { course } = courseClass;
        const tabs = [
          { id: 'students', text: 'Học sinh', count: courseClass.studentCount },
          { id: 'lessons', text: 'Lộ trình', count: courseClass.lessonCount },
          { id: 'schedule', text: 'Lịch học' },
          { id: 'stats', text: 'Thống kê' },
        ];
        const tab = tabs.find(({ id }) => id === searchParams.get('tab'))?.id ?? 'students';
        return (
          <>
            <PageHeader title={courseClass.name} backTo={backTo} backLabel={course.name} meta={<StatusBadge map={CLASS_STATUS} value={courseClass.status} />}>
              <ClassActions courseClass={courseClass} hasEditButton onDeleted={() => navigate(backTo, { replace: true })} />
            </PageHeader>
            <ClassOverview courseClass={courseClass} />
            <TabNav label="Nội dung lớp học" tabs={tabs} current={tab} />
            {tab === 'students' && <StudentsTab courseClass={courseClass} />}
            {tab === 'lessons' && (
              <Section title="Lộ trình của lớp" description="Mở và khóa bài cho riêng lớp này. Giáo viên của lớp cũng mở được bài.">
                <LessonOpenView courseId={course.id} courseClass={courseClass} />
              </Section>
            )}
            {tab === 'schedule' && <ClassSchedule courseClass={courseClass} />}
            {tab === 'stats' && (
              <Section
                title="Kết quả theo bài học"
                description="Tính trên học sinh của lớp đang có quyền vào khóa."
                actions={<ExportButton fallbackName="ket-qua-theo-bai.csv" fetchFile={() => exportLessonStats(course.id, { classId })} />}
              >
                <LessonStatsTable courseId={course.id} classId={classId} />
              </Section>
            )}
          </>
        );
      }}
    </QueryView>
  );
}
