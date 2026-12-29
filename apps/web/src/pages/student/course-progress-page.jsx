import { useParams } from 'react-router-dom';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { StudentLessonBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { ProgressSummaryCard } from '../../features/progress/components/progress-detail.jsx';
import { useCourseProgress } from '../../features/progress/hooks/use-progress.js';
import styles from './student-pages.module.css';

export function CourseProgressPage() {
  const { courseId } = useParams();
  const query = useCourseProgress(courseId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student/progress">Về kết quả của em</ButtonLink>}>
      {({ course, summary, lessons }) => (
        <>
          <PageHeader title="Kết quả của em" backTo={`/student/courses/${courseId}`} backLabel={course.name} />
          <ProgressSummaryCard summary={summary} />
          {lessons.length === 0 ? (
            <EmptyState title="Khóa học chưa có bài học" />
          ) : (
            <ol className={styles.results}>
              {lessons.map((lesson) => (
                <li key={lesson.lessonId} className={styles.result}>
                  <div className={styles.resultMain}>
                    <strong>
                      Bài {lesson.position}. {lesson.title}
                    </strong>
                    <p className={styles.muted}>{lesson.attemptCount > 0 ? `Đã làm ${lesson.attemptCount} lượt` : lesson.hasQuiz ? 'Chưa làm ôn tập' : 'Không có câu hỏi ôn tập'}</p>
                  </div>
                  <StudentLessonBadge status={lesson.status} />
                  {lesson.best && (
                    <span className={styles.score}>
                      {lesson.best.score}/{lesson.best.maxScore} điểm
                    </span>
                  )}
                  {lesson.attemptCount > 0 && lesson.isOpen && (
                    <ButtonLink to={`/student/lessons/${lesson.lessonId}/attempts`} aria-label={`Xem các lượt làm bài ${lesson.title}`}>
                      Xem các lượt
                    </ButtonLink>
                  )}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </QueryView>
  );
}
