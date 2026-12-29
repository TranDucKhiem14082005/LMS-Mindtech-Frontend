import { DataTable } from '../../../components/data-table.jsx';
import { ProgressBar } from '../../../components/progress-bar.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { formatPercent } from '../../../utils/format.js';
import { OpenBadge } from '../../lessons/components/lesson-status-badge.jsx';
import { useLessonStats } from '../hooks/use-progress.js';

export function LessonStatsTable({ courseId }) {
  const query = useLessonStats(courseId);
  return (
    <QueryView query={query} isEmpty={({ lessons }) => lessons.length === 0} empty={<EmptyState title="Chưa có bài học để thống kê" />}>
      {({ studentCount, lessons }) => (
        <DataTable
          caption="Kết quả theo bài học"
          rows={lessons}
          rowKey={({ id }) => id}
          columns={[
            { key: 'title', header: 'Bài học', render: ({ position, title }) => <strong>{`${position}. ${title}`}</strong> },
            { key: 'isOpen', header: 'Trạng thái', render: ({ isOpen }) => <OpenBadge isOpen={isOpen} /> },
            {
              key: 'completed',
              header: 'Học sinh đã xong',
              render: ({ title, completedCount }) => <ProgressBar label={`Đã xong bài ${title}`} value={completedCount} max={studentCount} text={`${completedCount}/${studentCount} học sinh`} />,
            },
            { key: 'attempted', header: 'Đã làm ôn tập', align: 'right', render: ({ hasQuiz, attemptedCount }) => (hasQuiz || attemptedCount ? attemptedCount : 'Không có câu hỏi') },
            { key: 'score', header: 'Điểm TB', align: 'right', render: ({ averageBestPercent }) => formatPercent(averageBestPercent) },
          ]}
        />
      )}
    </QueryView>
  );
}
