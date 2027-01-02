import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { StudentLessonBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { ProgressSummaryCard } from '../../features/progress/components/progress-detail.jsx';
import { useCourseProgress } from '../../features/progress/hooks/use-progress.js';
import { PendingBadge } from '../../features/quiz/components/pending-badge.jsx';
import { SUBMISSION_STATUS } from '../../features/submissions/submission-rules.js';
import { t } from '../../i18n/i18n.js';
import { cx } from '../../utils/class-names.js';
import styles from './student-pages.module.css';

function quizHint({ attemptCount, hasQuiz }) {
  if (attemptCount > 0) return t('Đã làm {attemptCount} lượt. Bấm để xem kết quả và làm lại', { attemptCount });
  return hasQuiz ? t('Chưa làm ôn tập') : t('Không có câu hỏi ôn tập');
}

function hintOf(lesson) {
  if (!lesson.hasSubmission) return quizHint(lesson);
  return t('{lesson}. Sản phẩm: {status}', { lesson: quizHint(lesson), status: (lesson.submission ? SUBMISSION_STATUS[lesson.submission.status].label : t('Chưa nộp')).toLowerCase() });
}

export function CourseProgressPage() {
  const { courseId } = useParams();
  const query = useCourseProgress(courseId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student/progress">{t('Về kết quả của em')}</ButtonLink>}>
      {({ course, summary, lessons }) => (
        <>
          <PageHeader title={t('Kết quả của em')} backTo={`/student/courses/${courseId}`} backLabel={course.name} />
          <ProgressSummaryCard summary={summary} />
          {lessons.length === 0 ? (
            <EmptyState title={t('Khóa học chưa có bài học')} />
          ) : (
            <ol className={styles.results}>
              {lessons.map((lesson) => (
                <li key={lesson.lessonId}>
                  <Link to={lesson.lessonId} className={cx(styles.result, styles.resultLink)}>
                    <span className={styles.resultMain}>
                      <strong>
                        {t('Bài {position}. {name}', { position: lesson.position, name: lesson.title })}
                      </strong>
                      <span className={styles.resultHint}>{hintOf(lesson)}</span>
                    </span>
                    <StudentLessonBadge lesson={lesson} />
                    {lesson.best && (
                      <span className={styles.score}>
                        {t('{score}/{maxScore} điểm', { score: lesson.best.score, maxScore: lesson.best.maxScore })}
                      </span>
                    )}
                    <PendingBadge attempt={lesson.best} />
                    <ChevronRight size={24} aria-hidden="true" className={styles.resultArrow} />
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </QueryView>
  );
}
