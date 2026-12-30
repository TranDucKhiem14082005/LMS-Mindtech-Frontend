import { DataTable } from '../../../components/data-table.jsx';
import { ProgressBar } from '../../../components/progress-bar.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { formatPercent } from '../../../utils/format.js';
import { OpenBadge, OpenClassesBadge } from '../../lessons/components/lesson-status-badge.jsx';
import { useLessonStats } from '../hooks/use-progress.js';
import styles from './progress-detail.module.css';

export function LessonStatsTable({ courseId, classId }) {
  const query = useLessonStats(courseId, classId);
  return (
    <QueryView query={query} isEmpty={({ lessons }) => lessons.length === 0} empty={<EmptyState title="Chưa có bài học để thống kê" />}>
      {({ studentCount, lessons }) => (
        <DataTable
          isWide
          caption="Kết quả theo bài học"
          rows={lessons}
          rowKey={({ id }) => id}
          columns={[
            { key: 'title', header: 'Bài học', render: ({ position, title }) => <strong>{`${position}. ${title}`}</strong> },
            { key: 'isOpen', header: 'Trạng thái', render: ({ openClassCount }) => (classId ? <OpenBadge isOpen={openClassCount > 0} /> : <OpenClassesBadge count={openClassCount} />) },
            {
              key: 'completed',
              header: 'Học sinh đã xong',
              render: ({ title, completedCount }) => (
                <div className={styles.bar}>
                  <ProgressBar label={`Đã xong bài ${title}`} value={completedCount} max={studentCount} text={`${completedCount}/${studentCount} học sinh`} />
                </div>
              ),
            },
            { key: 'attempted', header: 'Đã làm ôn tập', align: 'right', render: ({ hasQuiz, attemptedCount }) => (hasQuiz || attemptedCount ? attemptedCount : 'Không có câu hỏi') },
            { key: 'score', header: 'Điểm TB', align: 'right', render: ({ averageBestPercent }) => formatPercent(averageBestPercent) },
          ]}
        />
      )}
    </QueryView>
  );
}
