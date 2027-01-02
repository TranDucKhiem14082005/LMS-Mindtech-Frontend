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

const TODO = {
  quiz: 'Học xong rồi? Làm ôn tập để hoàn thành bài học nhé.',
  both: 'Em nộp sản phẩm và làm ôn tập xong là hoàn thành bài học.',
};

function LessonEnd({ lesson }) {
  const isDone = lesson.status === 'completed';
  if (!lesson.hasQuiz) {
    return (
      <section className={styles.lessonEnd} aria-label="Kết thúc bài học">
        {isDone ? <Alert tone="success">Em đã học xong bài này!</Alert> : <p>Bài này không có câu hỏi ôn tập.</p>}
        <div>
          <ButtonLink size="large" to={`/student/courses/${lesson.courseId}`}>
            Về lộ trình
          </ButtonLink>
        </div>
      </section>
    );
  }
  return (
    <section className={styles.lessonEnd} aria-label="Ôn tập">
      <p>{isDone ? 'Em đã học xong bài này. Em có thể làm lại ôn tập bao nhiêu lần cũng được.' : TODO[lesson.hasSubmission ? 'both' : 'quiz']}</p>
      <div className={styles.actions}>
        <ButtonLink variant="primary" size="large" icon={CircleCheck} to={`/student/lessons/${lesson.id}/quiz`}>
          {isDone ? 'Làm lại ôn tập' : 'Làm ôn tập'}
        </ButtonLink>
        <ButtonLink size="large" to={`/student/lessons/${lesson.id}/attempts`}>
          Các lượt đã làm
        </ButtonLink>
      </div>
    </section>
  );
}

export function LessonPage() {
  const { lessonId } = useParams();
  const query = useLesson(lessonId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student/courses">Về khóa học của em</ButtonLink>}>
      {(lesson) => (
        <>
          <PageHeader
            title={lesson.title}
            backTo={`/student/courses/${lesson.courseId}`}
            backLabel={lesson.courseName}
            meta={
              <>
                <span>Bài {lesson.position}</span>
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
