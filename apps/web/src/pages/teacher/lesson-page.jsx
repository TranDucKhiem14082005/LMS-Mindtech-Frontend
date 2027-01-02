import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { History } from 'lucide-react';
import { Button, ButtonLink } from '../../components/button.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { LessonBody } from '../../features/lessons/components/lesson-body.jsx';
import { LessonHistoryDialog } from '../../features/lessons/components/lesson-history-dialog.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { QuestionManager } from '../../features/questions/components/question-manager.jsx';
import { useQuestions } from '../../features/questions/hooks/use-questions.js';
import { SubmissionOutline } from '../../features/submissions/components/submission-outline.jsx';
import { LessonClasses } from './lesson-classes.jsx';
import { t } from '../../i18n/i18n.js';

function LessonQuestions({ lesson }) {
  const query = useQuestions(lesson.id);
  return <QuestionManager lessonId={lesson.id} query={query} quizQuestionCount={lesson.quizQuestionCount} />;
}

export function LessonPage() {
  const { lessonId } = useParams();
  const [searchParams] = useSearchParams();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const query = useLesson(lessonId);

  return (
    <QueryView query={query} errorAction={<ButtonLink to="/teacher/courses">{t('Về danh sách khóa học')}</ButtonLink>}>
      {(lesson) => {
        const from = lesson.classes.find(({ id }) => id === searchParams.get('class'));
        return (
          <>
            <PageHeader
              title={lesson.title}
              backTo={from ? `/teacher/classes/${from.id}` : `/teacher/courses/${lesson.courseId}`}
              backLabel={from ? from.name : lesson.courseName}
              meta={
                <>
                  <span>{t('Bài {position}', { position: lesson.position })}</span>
                  {from && <span>{lesson.courseName}</span>}
                </>
              }
            >
              <Button icon={History} onClick={() => setIsHistoryOpen(true)}>
                {t('Lịch sử mở, khóa')}
              </Button>
            </PageHeader>
            <LessonClasses lesson={lesson} />
            <div className={formStyles.sectionGap}>
              <LessonBody lesson={lesson} />
            </div>
            {lesson.hasSubmission && (
              <div className={formStyles.sectionGap}>
                <Section title={t('Nộp sản phẩm')} description={t('Học sinh nộp ngay trong bài. Bạn xem và đánh giá ở trang Chấm bài.')}>
                  <SubmissionOutline lesson={lesson} />
                </Section>
              </div>
            )}
            {lesson.canManageQuestions && (
              <div className={formStyles.sectionGap}>
                <LessonQuestions lesson={lesson} />
              </div>
            )}
            {isHistoryOpen && <LessonHistoryDialog lesson={lesson} onClose={() => setIsHistoryOpen(false)} />}
          </>
        );
      }}
    </QueryView>
  );
}
