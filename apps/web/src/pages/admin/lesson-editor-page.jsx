import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate, useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { AssetManager } from '../../features/lessons/components/asset-manager.jsx';
import { DeleteLessonDialog } from '../../features/lessons/components/delete-lesson-dialog.jsx';
import { LessonForm } from '../../features/lessons/components/lesson-form.jsx';
import { OpenBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { listQuestions } from '../../features/questions/api/questions-api.js';
import { QuestionManager } from '../../features/questions/components/question-manager.jsx';

function LessonEditor({ lessonId, onDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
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
          >
            <Button icon={Trash2} onClick={() => setIsDeleting(true)}>
              Xóa bài học
            </Button>
          </PageHeader>
          <Section title="Nội dung">
            <LessonForm key={lesson.id} lesson={lesson} hasActiveQuestions={questions.data?.some(({ isActive }) => isActive)} />
          </Section>
          <AssetManager lesson={lesson} />
          <QuestionManager lessonId={lessonId} query={questions} />
          {isDeleting && <DeleteLessonDialog lesson={lesson} onDeleted={() => onDeleted(lesson)} onClose={() => setIsDeleting(false)} />}
        </>
      )}
    </QueryView>
  );
}

export function LessonEditorPage() {
  const { lessonId } = useParams();
  const queryClient = useQueryClient();
  const [deleted, setDeleted] = useState(null);

  // Gỡ cả trang soạn trước khi chuyển trang: không tải lại bài vừa xóa, không hỏi về thay đổi chưa lưu.
  if (deleted) return <Navigate to={`/admin/courses/${deleted.courseId}`} replace />;
  return (
    <LessonEditor
      lessonId={lessonId}
      onDeleted={(lesson) => {
        setDeleted(lesson);
        queryClient.removeQueries({ queryKey: ['lesson', lesson.id] });
        queryClient.removeQueries({ queryKey: ['questions', lesson.id] });
      }}
    />
  );
}
