import { useParams } from 'react-router-dom';
import { BookOpen, CircleCheck, CirclePlay, Lock, RotateCcw } from 'lucide-react';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { StudentLessonBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { useCourseProgress } from '../../features/progress/hooks/use-progress.js';
import { AnswerReview } from '../../features/quiz/components/attempt-review.jsx';
import { AttemptScore } from '../../features/quiz/components/pending-badge.jsx';
import { useAttempt, useAttempts } from '../../features/quiz/hooks/use-quiz.js';
import { SUBMISSION_ANCHOR } from '../../features/submissions/components/submission-panel.jsx';
import { SubmissionBadge } from '../../features/submissions/components/submission-badge.jsx';
import { t } from '../../i18n/i18n.js';
import { formatScore } from '../../utils/format.js';
import { AttemptList } from './attempt-list.jsx';
import styles from './student-pages.module.css';

function LatestAnswers({ attemptId }) {
  const query = useAttempt(attemptId);
  return <QueryView query={query}>{(attempt) => <AnswerReview attempt={attempt} who={t('Em')} />}</QueryView>;
}

function LessonAttempts({ lesson }) {
  const query = useAttempts(lesson.lessonId);
  return (
    <QueryView query={query}>
      {(attempts) => (
        <>
          <dl className={styles.stats}>
            <div>
              <dt>{t('Điểm cao nhất')}</dt>
              <dd>
                <AttemptScore attempt={lesson.best} />
              </dd>
            </div>
            <div>
              <dt>{t('Lượt gần nhất')}</dt>
              <dd>
                <AttemptScore attempt={attempts[0]} />
              </dd>
            </div>
            <div>
              <dt>{t('Số lượt đã làm')}</dt>
              <dd>{attempts.length}</dd>
            </div>
          </dl>
          <Section title={t('Bài làm gần nhất của em')}>
            <LatestAnswers attemptId={attempts[0].id} />
          </Section>
          <Section title={t('Các lượt đã làm')}>
            <AttemptList attempts={attempts} />
          </Section>
        </>
      )}
    </QueryView>
  );
}

function SubmissionLine({ lesson }) {
  return (
    <Section title={t('Sản phẩm')}>
      <div className={styles.actions}>
        <SubmissionBadge submission={lesson.submission} />
        <ButtonLink to={`/student/lessons/${lesson.lessonId}#${SUBMISSION_ANCHOR}`}>{lesson.submission ? t('Xem sản phẩm đã nộp') : t('Nộp sản phẩm')}</ButtonLink>
      </div>
    </Section>
  );
}

function LessonResult({ lesson }) {
  const lessonPath = `/student/lessons/${lesson.lessonId}`;
  if (!lesson.isOpen) {
    return (
      <EmptyState icon={Lock} title={lesson.best ? t('Bài học này đang khóa') : t('Bài học này chưa mở')}>
        {lesson.best ? t('Điểm cao nhất của em là {best}{note}. Em làm lại được khi giáo viên mở bài.', { best: formatScore(lesson.best), note: lesson.best.pendingCount > 0 ? t(' (chờ chấm)') : '' }) : t('Giáo viên sẽ mở bài khi đến lượt học.')}
      </EmptyState>
    );
  }
  if (lesson.attemptCount > 0) return <LessonAttempts lesson={lesson} />;
  const openLesson = (
    <ButtonLink variant="primary" size="large" icon={CirclePlay} to={lessonPath}>
      {t('Vào bài học')}
    </ButtonLink>
  );
  if (!lesson.hasQuiz) return <EmptyState icon={BookOpen} title={t('Bài này không có câu hỏi ôn tập')} action={openLesson} />;
  if (!lesson.firstViewedAt) {
    return (
      <EmptyState icon={BookOpen} title={t('Em chưa học bài này')} action={openLesson}>
        {t('Em xem bài học trước rồi làm ôn tập nhé.')}
      </EmptyState>
    );
  }
  return (
    <EmptyState
      icon={CircleCheck}
      title={t('Em chưa làm ôn tập bài này')}
      action={
        <ButtonLink variant="primary" size="large" to={`${lessonPath}/quiz`}>
          {t('Làm ôn tập')}
        </ButtonLink>
      }
    />
  );
}

export function LessonResultPage() {
  const { courseId, lessonId } = useParams();
  const query = useCourseProgress(courseId);
  const backTo = `/student/courses/${courseId}/progress`;
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student/progress">{t('Về kết quả của em')}</ButtonLink>}>
      {({ lessons }) => {
        const lesson = lessons.find((item) => item.lessonId === lessonId);
        if (!lesson) return <EmptyState title={t('Không tìm thấy bài học')} action={<ButtonLink to={backTo}>{t('Về kết quả của em')}</ButtonLink>} />;
        const canRetry = lesson.isOpen && lesson.hasQuiz && lesson.attemptCount > 0;
        return (
          <>
            <PageHeader
              title={lesson.title}
              documentTitle={t('Kết quả: {name}', { name: lesson.title })}
              backTo={backTo}
              backLabel={t('Kết quả của em')}
              meta={
                <>
                  <span>{t('Bài {position}', { position: lesson.position })}</span>
                  <StudentLessonBadge lesson={lesson} />
                </>
              }
            >
              {canRetry && (
                <>
                  <ButtonLink size="large" to={`/student/lessons/${lessonId}`}>
                    {t('Xem lại bài học')}
                  </ButtonLink>
                  <ButtonLink variant="primary" size="large" icon={RotateCcw} to={`/student/lessons/${lessonId}/quiz`}>
                    {t('Làm lại ôn tập')}
                  </ButtonLink>
                </>
              )}
            </PageHeader>
            {lesson.hasSubmission && lesson.isOpen && <SubmissionLine lesson={lesson} />}
            <LessonResult lesson={lesson} />
          </>
        );
      }}
    </QueryView>
  );
}
