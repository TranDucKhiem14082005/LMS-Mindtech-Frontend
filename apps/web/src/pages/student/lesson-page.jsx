import { useParams } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import { Alert } from '../../components/alert.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { QueryView } from '../../components/states.jsx';
import { LessonBody } from '../../features/lessons/components/lesson-body.jsx';
import { StudentLessonBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { SubmissionPanel } from '../../features/submissions/components/submission-panel.jsx';
import styles from './student-pages.module.css';
import { t } from '../../i18n/i18n.js';

const TODO = {
  quiz: t('Học xong rồi? Làm ôn tập để hoàn thành bài học nhé.'),
  both: t('Em nộp sản phẩm và làm ôn tập xong là hoàn thành bài học.'),
};

function LessonEnd({ lesson }) {
  const isDone = lesson.status === 'completed';
  if (!lesson.hasQuiz) {
    return (
      <section className={styles.lessonEnd} aria-label={t('Kết thúc bài học')}>
        {isDone ? <Alert tone="success">{t('Em đã học xong bài này!')}</Alert> : <p>{t('Bài này không có câu hỏi ôn tập.')}</p>}
        <div>
          <ButtonLink size="large" to={`/student/courses/${lesson.courseId}`}>
            {t('Về lộ trình')}
          </ButtonLink>
        </div>
      </section>
    );
  }
  return (
    <section className={styles.lessonEnd} aria-label={t('Ôn tập')}>
      <p>{isDone ? t('Em đã học xong bài này. Em có thể làm lại ôn tập bao nhiêu lần cũng được.') : TODO[lesson.hasSubmission ? 'both' : 'quiz']}</p>
      <div className={styles.actions}>
        <ButtonLink variant="primary" size="large" icon={CircleCheck} to={`/student/lessons/${lesson.id}/quiz`}>
          {isDone ? t('Làm lại ôn tập') : t('Làm ôn tập')}
        </ButtonLink>
        <ButtonLink size="large" to={`/student/lessons/${lesson.id}/attempts`}>
          {t('Các lượt đã làm')}
        </ButtonLink>
      </div>
    </section>
  );
}

export function LessonPage() {
  const { lessonId } = useParams();
  const query = useLesson(lessonId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student/courses">{t('Về khóa học của em')}</ButtonLink>}>
      {(lesson) => (
        <>
          <PageHeader
            title={lesson.title}
            backTo={`/student/courses/${lesson.courseId}`}
            backLabel={lesson.courseName}
            meta={
              <>
                <span>{t('Bài {position}', { position: lesson.position })}</span>
                <StudentLessonBadge lesson={lesson} />
              </>
            }
          />
          <LessonBody lesson={lesson} />
          {lesson.hasSubmission && <SubmissionPanel lessonId={lesson.id} />}
          <LessonEnd lesson={lesson} />
        </>
      )}
    </QueryView>
  );
}
