import { Link } from 'react-router-dom';
import { DataTable } from '../../components/data-table.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { ProgressBar } from '../../components/progress-bar.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { formatPercent } from '../../utils/format.js';

export function DashboardPage() {
  const { user } = useAuth();
  const query = useDashboard();
  return (
    <>
      <PageHeader title={`Xin chào, ${user.fullName}`} documentTitle="Tổng quan" lead="Theo dõi các khóa học phụ trách và mở bài cho học sinh." banner />
      <Section title="Khóa học phụ trách">
        <QueryView query={query} isEmpty={({ courses }) => courses.length === 0} empty={<EmptyState title="Bạn chưa được phân công khóa học">Admin sẽ phân công khóa học cho bạn.</EmptyState>}>
          {({ courses }) => (
            <DataTable
              caption="Tình hình các khóa học phụ trách"
              rows={courses}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'name',
                  header: 'Khóa học',
                  render: ({ id, name, code }) => (
                    <>
                      <Link to={`/teacher/courses/${id}`} className={formStyles.strong}>
                        {name}
                      </Link>
                      <div className={formStyles.muted}>{code}</div>
                    </>
                  ),
                },
                { key: 'students', header: 'Học sinh', align: 'right', render: ({ studentCount }) => studentCount },
                {
                  key: 'opened',
                  header: 'Bài đã mở',
                  nowrap: true,
                  render: ({ openedLessons, totalLessons }) => (
                    <>
                      {openedLessons}/{totalLessons}
                      <div className={formStyles.muted}>{totalLessons - openedLessons} bài chưa mở</div>
                    </>
                  ),
                },
                {
                  key: 'completion',
                  header: 'Hoàn thành trung bình',
                  render: ({ name, averageCompletionPercent }) => (
                    <ProgressBar label={`Hoàn thành trung bình khóa ${name}`} value={averageCompletionPercent ?? 0} max={100} text={formatPercent(averageCompletionPercent)} />
                  ),
                },
                { key: 'score', header: 'Điểm ôn tập TB', align: 'right', render: ({ averageBestPercent }) => formatPercent(averageBestPercent) },
              ]}
            />
          )}
        </QueryView>
      </Section>
    </>
  );
}
