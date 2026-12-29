import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useParams } from 'react-router-dom';
import { History, Lock, Trash2 } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { AssetManager } from '../../features/lessons/components/asset-manager.jsx';
import { CloseLessonDialog } from '../../features/lessons/components/close-lesson-dialog.jsx';
import { DeleteLessonDialog } from '../../features/lessons/components/delete-lesson-dialog.jsx';
import { LessonForm } from '../../features/lessons/components/lesson-form.jsx';
import { LessonHistoryDialog } from '../../features/lessons/components/lesson-history-dialog.jsx';
import { OpenBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { QuestionManager } from '../../features/questions/components/question-manager.jsx';
import { useQuestions } from '../../features/questions/hooks/use-questions.js';

function LessonEditor({ lessonId, onDeleted }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const query = useLesson(lessonId);
  const questions = useQuestions(lessonId);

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
            {lesson.isOpen && (
              <Button icon={Lock} onClick={() => setDialog('close')}>
                Khóa bài
              </Button>
            )}
            <Button icon={History} onClick={() => setDialog('history')}>
              Lịch sử mở, khóa
            </Button>
            <Button icon={Trash2} onClick={() => setDialog('delete')}>
              Xóa bài học
            </Button>
          </PageHeader>
          <Section title="Nội dung">
            <LessonForm key={lesson.id} lesson={lesson} activeQuestionCount={questions.data?.filter(({ isActive }) => isActive).length} />
          </Section>
          <AssetManager lesson={lesson} />
          <QuestionManager lessonId={lessonId} query={questions} quizQuestionCount={lesson.quizQuestionCount} />
          {dialog === 'close' && <CloseLessonDialog lesson={lesson} onClose={close} />}
          {dialog === 'history' && <LessonHistoryDialog lesson={lesson} onClose={close} />}
          {dialog === 'delete' && <DeleteLessonDialog lesson={lesson} onDeleted={() => onDeleted(lesson)} onClose={close} />}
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
