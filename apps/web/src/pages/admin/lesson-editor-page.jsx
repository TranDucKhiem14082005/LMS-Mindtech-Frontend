import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { Eye, History, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../components/action-menu.jsx';
import { Badge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { ScrollStrip } from '../../components/scroll-strip.jsx';
import { QueryView } from '../../components/states.jsx';
import { LessonClasses } from '../../features/classes/components/lesson-classes.jsx';
import { AssetManager } from '../../features/lessons/components/asset-manager.jsx';
import { DeckSection } from '../../features/lessons/components/deck-section.jsx';
import { DeleteLessonDialog } from '../../features/lessons/components/delete-lesson-dialog.jsx';
import { LessonForm } from '../../features/lessons/components/lesson-form.jsx';
import { LessonHistoryDialog } from '../../features/lessons/components/lesson-history-dialog.jsx';
import { LessonPreviewDialog } from '../../features/lessons/components/lesson-preview-dialog.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { LessonStudents } from '../../features/progress/components/lesson-students.jsx';
import { QuestionManager } from '../../features/questions/components/question-manager.jsx';
import { useQuestions } from '../../features/questions/hooks/use-questions.js';
import { SubmissionFormSection } from '../../features/submissions/components/submission-form-section.jsx';
import styles from './lesson-editor-page.module.css';
import { t } from '../../i18n/i18n.js';

function goToPart(id) {
  const part = document.getElementById(id);
  if (!part) return;
  part.scrollIntoView?.();
  part.focus({ preventScroll: true });
}

function PartNav({ parts }) {
  return (
    <ScrollStrip aria-label={t('Các phần của bài học')} className={styles.nav} trackClassName={styles.parts}>
      {parts.map(({ id, text, count }) => (
        <button key={id} type="button" className={styles.jump} onClick={() => goToPart(id)}>
          {text}
          {count !== undefined && <span className={styles.count}>{count}</span>}
        </button>
      ))}
    </ScrollStrip>
  );
}

function LessonEditor({ lessonId, onDeleted }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const query = useLesson(lessonId);
  const questions = useQuestions(lessonId);
  const { hash } = useLocation();
  const isReady = query.isSuccess && !questions.isPending;
  const jumpedTo = useRef('');

  useEffect(() => {
    if (!isReady || !hash || jumpedTo.current === hash) return;
    jumpedTo.current = hash;
    goToPart(hash.slice(1));
  }, [isReady, hash]);

  return (
    <QueryView query={query}>
      {(lesson) => {
        const classes = lesson.classes ?? [];
        const openCount = classes.filter(({ isOpen }) => isOpen).length;
        const countDecks = (section) => lesson.slideDecks.filter((deck) => deck.section === section).length;
        const parts = [
          { id: 'noi-dung', text: t('Nội dung'), body: <LessonForm key={lesson.id} lesson={lesson} activeQuestionCount={questions.data?.filter(({ isActive }) => isActive).length} /> },
          { id: 'tep-noi-dung', text: t('Tệp nội dung học'), count: countDecks('content'), body: <DeckSection lesson={lesson} section="content" /> },
          { id: 'tep-thuc-hanh', text: t('Tệp thực hành'), count: countDecks('practice'), body: <DeckSection lesson={lesson} section="practice" /> },
          { id: 'tep', text: t('Video và tệp khác'), count: lesson.assets.length, body: <AssetManager lesson={lesson} /> },
          { id: 'nop-san-pham', text: t('Nộp sản phẩm'), body: <SubmissionFormSection lessonId={lessonId} /> },
          { id: 'cau-hoi', text: t('Câu hỏi'), count: questions.data?.length, body: <QuestionManager lessonId={lessonId} query={questions} quizQuestionCount={lesson.quizQuestionCount} /> },
          { id: 'lop', text: t('Mở theo lớp'), count: classes.length > 0 ? `${openCount}/${classes.length}` : undefined, body: <LessonClasses lesson={lesson} /> },
          { id: 'hoc-sinh', text: t('Kết quả học sinh'), body: <LessonStudents lesson={lesson} /> },
        ];
        return (
          <>
            <PageHeader
              title={lesson.title}
              backTo={`/admin/courses/${lesson.courseId}?tab=lessons`}
              backLabel={lesson.courseName}
              meta={
                <>
                  <span>{t('Bài {position}', { position: lesson.position })}</span>
                  {!lesson.isActive && <Badge tone="warm">{t('Đang ẩn')}</Badge>}
                </>
              }
            >
              <Button icon={Eye} onClick={() => setDialog('view')}>
                {t('Xem trước')}
              </Button>
              <ActionMenu
                label={t('Thao tác: {name}', { name: lesson.title })}
                items={[
                  { label: t('Lịch sử mở, khóa'), icon: History, onSelect: () => setDialog('history') },
                  { label: t('Xóa bài học'), icon: Trash2, danger: true, onSelect: () => setDialog('delete') },
                ]}
              />
            </PageHeader>
            <PartNav parts={parts} />
            {parts.map(({ id, body }) => (
              <div key={id} id={id} tabIndex={-1} className={styles.part}>
                {body}
              </div>
            ))}
            {dialog === 'view' && <LessonPreviewDialog lesson={lesson} onClose={close} isEditing />}
            {dialog === 'history' && <LessonHistoryDialog lesson={lesson} onClose={close} />}
            {dialog === 'delete' && <DeleteLessonDialog lesson={lesson} onDeleted={() => onDeleted(lesson)} onClose={close} />}
          </>
        );
      }}
    </QueryView>
  );
}

export function LessonEditorPage() {
  const { lessonId } = useParams();
  const queryClient = useQueryClient();
  const [deleted, setDeleted] = useState(null);

  // Gỡ cả trang soạn trước khi chuyển trang: không tải lại bài vừa xóa, không hỏi về thay đổi chưa lưu.
  if (deleted) return <Navigate to={`/admin/courses/${deleted.courseId}?tab=lessons`} replace />;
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
