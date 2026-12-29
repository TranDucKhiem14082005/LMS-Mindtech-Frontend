import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { History } from 'lucide-react';
import { Button, ButtonLink } from '../../components/button.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { QueryView } from '../../components/states.jsx';
import { LessonBody } from '../../features/lessons/components/lesson-body.jsx';
import { LessonHistoryDialog } from '../../features/lessons/components/lesson-history-dialog.jsx';
import { OpenBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { OpenLessonDialog } from '../../features/lessons/components/open-lesson-dialog.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { QuestionManager } from '../../features/questions/components/question-manager.jsx';
import { useQuestions } from '../../features/questions/hooks/use-questions.js';
import { formatDateTime } from '../../utils/format.js';

function LessonQuestions({ lesson }) {
  const query = useQuestions(lesson.id);
  return <QuestionManager lessonId={lesson.id} query={query} quizQuestionCount={lesson.quizQuestionCount} />;
}

export function LessonPage() {
  const { lessonId } = useParams();
  const [isOpening, setIsOpening] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const query = useLesson(lessonId);

  return (
    <QueryView query={query} errorAction={<ButtonLink to="/teacher/courses">Về danh sách khóa học</ButtonLink>}>
      {(lesson) => (
        <>
          <PageHeader
            title={lesson.title}
            backTo={`/teacher/courses/${lesson.courseId}`}
            backLabel={lesson.courseName}
            meta={
              <>
                <span>Bài {lesson.position}</span>
                <OpenBadge isOpen={lesson.isOpen} />
                {lesson.isOpen && (
                  <span>
                    Mở lúc {formatDateTime(lesson.openedAt)}
                    {lesson.openedBy && ` bởi ${lesson.openedBy.fullName}`}
                  </span>
                )}
              </>
            }
          >
            <Button icon={History} onClick={() => setIsHistoryOpen(true)}>
              Lịch sử mở, khóa
            </Button>
            {!lesson.isOpen && lesson.isActive !== false && (
              <Button variant="primary" onClick={() => setIsOpening(true)}>
                Mở bài
              </Button>
            )}
          </PageHeader>
          <LessonBody lesson={lesson} />
          {lesson.canManageQuestions && (
            <div className={formStyles.sectionGap}>
              <LessonQuestions lesson={lesson} />
            </div>
          )}
          {isHistoryOpen && <LessonHistoryDialog lesson={lesson} onClose={() => setIsHistoryOpen(false)} />}
          {isOpening && <OpenLessonDialog lesson={lesson} onClose={() => setIsOpening(false)} />}
        </>
      )}
    </QueryView>
  );
}
