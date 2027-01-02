import { useState } from 'react';
import { Button } from '../../../components/button.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { LessonProgressBar } from '../../../components/progress-bar.jsx';
import { t } from '../../../i18n/i18n.js';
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
        {t('Đã mở {openedLessons}/{totalLessons} bài. Chưa hoàn thành {totalLessons2} bài.', { openedLessons: summary.openedLessons, totalLessons: summary.totalLessons, totalLessons2: summary.totalLessons - summary.completedLessons })}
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
        caption={t('Kết quả từng bài của {fullName}', { fullName: progress.student.fullName })}
        rows={progress.lessons}
        rowKey={({ lessonId }) => lessonId}
        columns={[
          { key: 'title', header: t('Bài học'), render: ({ position, title }) => <strong>{`${position}. ${title}`}</strong> },
          { key: 'status', header: t('Trạng thái'), render: (lesson) => <StudentLessonBadge lesson={lesson} /> },
          { key: 'viewed', header: t('Xem lần đầu'), render: ({ firstViewedAt }) => formatDateTime(firstViewedAt) },
          { key: 'completed', header: t('Hoàn thành'), render: ({ completedAt }) => formatDateTime(completedAt) },
          { key: 'best', header: t('Điểm cao nhất'), align: 'right', render: ({ hasQuiz, best }) => (hasQuiz || best ? <AttemptScore attempt={best} /> : t('Không có câu hỏi')) },
          {
            key: 'attempts',
            header: t('Lượt làm'),
            nowrap: true,
            render: (row) =>
              row.attemptCount > 0 ? (
                <Button onClick={() => setLesson(row)} aria-label={t('Xem {attemptCount} lượt làm bài {name}', { attemptCount: row.attemptCount, name: row.title })}>
                  {t('Xem {attemptCount} lượt', { attemptCount: row.attemptCount })}
                </Button>
              ) : (
                '0'
              ),
          },
          hasWork && {
            key: 'submission',
            header: t('Sản phẩm'),
            render: (row) => <SubmissionCell {...row} label={t('Xem sản phẩm bài {name}', { name: row.title })} onOpen={() => setWork(row)} />,
          },
        ].filter(Boolean)}
      />
      {work && <SubmissionsDialog lesson={work} student={progress.student} onClose={() => setWork(null)} />}
      {lesson && <AttemptsDialog lesson={lesson} student={progress.student} onClose={() => setLesson(null)} />}
    </>
  );
}
