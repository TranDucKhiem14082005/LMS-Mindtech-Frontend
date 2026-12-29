import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { AssetManager } from '../../features/lessons/components/asset-manager.jsx';
import { LessonForm } from '../../features/lessons/components/lesson-form.jsx';
import { OpenBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { listQuestions } from '../../features/questions/api/questions-api.js';
import { QuestionManager } from '../../features/questions/components/question-manager.jsx';

export function LessonEditorPage() {
  const { lessonId } = useParams();
  const query = useLesson(lessonId);
  const questions = useQuery({ queryKey: ['questions', lessonId], queryFn: ({ signal }) => listQuestions(lessonId, signal) });

  return (
    <QueryView query={query}>
      {(lesson) => (
        <>
          <PageHeader
            title={lesson.title}
            backTo={`/admin/courses/${lesson.courseId}`}
            backLabel={lesson.courseName}
            meta={
              <>
                <span>Bài {lesson.position}</span>
                <OpenBadge isOpen={lesson.isOpen} />
              </>
            }
          />
          <Section title="Nội dung">
            <LessonForm key={lesson.id} lesson={lesson} hasActiveQuestions={questions.data?.some(({ isActive }) => isActive)} />
          </Section>
          <AssetManager lesson={lesson} />
          <QuestionManager lessonId={lessonId} query={questions} />
        </>
      )}
    </QueryView>
  );
}
