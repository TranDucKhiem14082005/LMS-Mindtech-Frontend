import { useState } from 'react';
import { Button } from '../../../components/button.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { LessonProgressBar } from '../../../components/progress-bar.jsx';
import { formatDateTime } from '../../../utils/format.js';
import { StudentLessonBadge } from '../../lessons/components/lesson-status-badge.jsx';
import { AttemptsDialog } from '../../quiz/components/attempts-dialog.jsx';
import { AttemptScore } from '../../quiz/components/pending-badge.jsx';
import { SubmissionCell } from '../../submissions/components/submission-cell.jsx';
import { SubmissionsDialog } from '../../submissions/components/submissions-dialog.jsx';
import styles from './progress-detail.module.css';

export function ProgressSummaryCard({ summary }) {
  return (
    <div className={styles.summary}>
      <LessonProgressBar progress={summary} showPercent />
      <p>
        Đã mở {summary.openedLessons}/{summary.totalLessons} bài. Chưa hoàn thành {summary.totalLessons - summary.completedLessons} bài.
      </p>
    </div>
  );
}

export function StudentProgressDetail({ progress }) {
  const [lesson, setLesson] = useState(null);
  const [work, setWork] = useState(null);
  const hasWork = progress.lessons.some(({ hasSubmission, submission }) => hasSubmission || submission);
  return (
    <>
      <ProgressSummaryCard summary={progress.summary} />
      <DataTable
        isWide
        caption={`Kết quả từng bài của ${progress.student.fullName}`}
        rows={progress.lessons}
        rowKey={({ lessonId }) => lessonId}
        columns={[
          { key: 'title', header: 'Bài học', render: ({ position, title }) => <strong>{`${position}. ${title}`}</strong> },
          { key: 'status', header: 'Trạng thái', render: (lesson) => <StudentLessonBadge lesson={lesson} /> },
          { key: 'viewed', header: 'Xem lần đầu', render: ({ firstViewedAt }) => formatDateTime(firstViewedAt) },
          { key: 'completed', header: 'Hoàn thành', render: ({ completedAt }) => formatDateTime(completedAt) },
          { key: 'best', header: 'Điểm cao nhất', align: 'right', render: ({ hasQuiz, best }) => (hasQuiz || best ? <AttemptScore attempt={best} /> : 'Không có câu hỏi') },
          {
            key: 'attempts',
            header: 'Lượt làm',
            nowrap: true,
            render: (row) =>
              row.attemptCount > 0 ? (
                <Button onClick={() => setLesson(row)} aria-label={`Xem ${row.attemptCount} lượt làm bài ${row.title}`}>
                  Xem {row.attemptCount} lượt
                </Button>
              ) : (
                '0'
              ),
          },
          hasWork && {
            key: 'submission',
            header: 'Sản phẩm',
            render: (row) => <SubmissionCell {...row} label={`Xem sản phẩm bài ${row.title}`} onOpen={() => setWork(row)} />,
          },
        ].filter(Boolean)}
      />
      {work && <SubmissionsDialog lesson={work} student={progress.student} onClose={() => setWork(null)} />}
      {lesson && <AttemptsDialog lesson={lesson} student={progress.student} onClose={() => setLesson(null)} />}
    </>
  );
}
