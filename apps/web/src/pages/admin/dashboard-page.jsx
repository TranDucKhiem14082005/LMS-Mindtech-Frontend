import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, KeyRound, School, TrendingUp, Users } from 'lucide-react';
import { DataTable } from '../../components/data-table.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { ProgressBar } from '../../components/progress-bar.jsx';
import { Section } from '../../components/section.jsx';
import { StatGrid, StatTile } from '../../components/stat-tile.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { TodoList } from '../../features/dashboard/components/todo-list.jsx';
import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { formatPercent } from '../../utils/format.js';

const COURSE_COLUMNS = [
  {
    key: 'name',
    header: 'Khóa học',
    render: ({ id, name, code }) => (
      <>
        <Link to={`/admin/courses/${id}`} className={formStyles.strong}>
          {name}
        </Link>
        <div className={formStyles.muted}>{code}</div>
      </>
    ),
  },
  { key: 'students', header: 'Học sinh', align: 'right', render: ({ studentCount }) => studentCount },
  { key: 'classes', header: 'Lớp đang học', align: 'right', render: ({ activeClassCount }) => activeClassCount },
  {
    key: 'progress',
    header: 'Hoàn thành trung bình',
    render: ({ name, averageCompletionPercent }) => (
      <ProgressBar label={`Hoàn thành trung bình khóa ${name}`} value={averageCompletionPercent ?? 0} max={100} text={formatPercent(averageCompletionPercent)} />
    ),
  },
];

export function DashboardPage() {
  const query = useDashboard();
  return (
    <>
      <PageHeader title="Tổng quan" />
      <QueryView query={query}>
        {(data) => (
          <>
            <Section title="Cần xử lý">
              <TodoList todo={data.todo} />
            </Section>
            <Section title="Số liệu chính">
              <StatGrid>
                <StatTile icon={GraduationCap} label="Học sinh" value={data.studentCount} to="/admin/users?role=student" />
                <StatTile icon={Users} label="Giáo viên" value={data.teacherCount} to="/admin/users?role=teacher" />
                <StatTile icon={BookOpen} label="Khóa đang hoạt động" value={`${data.activeCourseCount}/${data.courseCount}`} to="/admin/courses?status=active" />
                <StatTile icon={School} label="Lớp đang học" value={data.activeClassCount} to="/admin/classes?status=active" />
                <StatTile icon={KeyRound} label="Lượt cấp quyền" value={data.grantedCount} to="/admin/enrollments?status=granted" />
                <StatTile icon={TrendingUp} label="Hoàn thành trung bình" value={formatPercent(data.averageCompletionPercent)} />
              </StatGrid>
            </Section>
            <Section title="Tiến trình theo khóa học" description="Các khóa đang hoạt động có nhiều học sinh nhất.">
              {data.courses.length === 0 ? (
                <EmptyState title="Chưa có khóa nào có học sinh">Tiến trình hiện ở đây sau khi học sinh được cấp quyền vào khóa.</EmptyState>
              ) : (
                <DataTable caption="Tiến trình theo khóa học" rows={data.courses} rowKey={({ id }) => id} columns={COURSE_COLUMNS} />
              )}
            </Section>
          </>
        )}
      </QueryView>
    </>
  );
}
