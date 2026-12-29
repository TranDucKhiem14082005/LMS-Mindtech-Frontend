import { Link } from 'react-router-dom';
import { BookOpen, CirclePlay, GraduationCap, KeyRound, TrendingUp, Users } from 'lucide-react';
import { DataTable } from '../../components/data-table.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { ProgressBar } from '../../components/progress-bar.jsx';
import { Section } from '../../components/section.jsx';
import { StatGrid, StatTile } from '../../components/stat-tile.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { formatPercent } from '../../utils/format.js';

export function DashboardPage() {
  const query = useDashboard();
  return (
    <>
      <PageHeader title="Tổng quan" />
      <QueryView query={query}>
        {(data) => (
          <>
            <StatGrid>
              <StatTile icon={GraduationCap} label="Học sinh" value={data.studentCount} />
              <StatTile icon={Users} label="Giáo viên" value={data.teacherCount} />
              <StatTile icon={BookOpen} label="Khóa học" value={data.courseCount} />
              <StatTile icon={CirclePlay} label="Khóa đang hoạt động" value={data.activeCourseCount} />
              <StatTile icon={KeyRound} label="Lượt cấp quyền" value={data.grantedCount} />
              <StatTile icon={TrendingUp} label="Hoàn thành trung bình" value={formatPercent(data.averageCompletionPercent)} />
            </StatGrid>
            <div className={formStyles.sectionGap}>
              <Section title="Tiến trình theo khóa học" description="Các khóa đang hoạt động có nhiều học sinh nhất.">
                {data.courses.length === 0 ? (
                  <EmptyState title="Chưa có khóa học đang hoạt động" />
                ) : (
                  <DataTable
                    caption="Tiến trình theo khóa học"
                    rows={data.courses}
                    rowKey={({ id }) => id}
                    columns={[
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
                      { key: 'students', header: 'Học sinh có quyền', align: 'right', render: ({ studentCount }) => studentCount },
                      {
                        key: 'progress',
                        header: 'Hoàn thành trung bình',
                        render: ({ name, averageCompletionPercent }) => (
                          <ProgressBar label={`Hoàn thành trung bình khóa ${name}`} value={averageCompletionPercent ?? 0} max={100} text={formatPercent(averageCompletionPercent)} />
                        ),
                      },
                    ]}
                  />
                )}
              </Section>
            </div>
          </>
        )}
      </QueryView>
    </>
  );
}
