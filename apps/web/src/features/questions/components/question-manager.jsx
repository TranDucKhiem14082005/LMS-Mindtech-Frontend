import { useState } from 'react';
import { CircleCheck, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { ConfirmDialog } from '../../../components/dialog.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import rowStyles from '../../lessons/components/lesson-rows.module.css';
import { deleteQuestion, orderQuestions, updateQuestion } from '../api/questions-api.js';
import { QuestionDialog } from './question-dialog.jsx';

const INVALIDATE = ['questions', 'lessons', 'lesson'];

function DeleteQuestionDialog({ question, onClose }) {
  const mutation = useApiMutation(() => deleteQuestion(question.id), { invalidate: INVALIDATE, toastError: false, successMessage: 'Đã xóa câu hỏi.', onSuccess: onClose });
  return (
    <ConfirmDialog title="Xóa câu hỏi?" confirmLabel="Xóa câu hỏi" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        <strong>{question.prompt}</strong>
      </p>
      <p>Lịch sử làm bài của học sinh vẫn giữ nguyên. Muốn tạm dừng thì chọn "Ngừng dùng".</p>
    </ConfirmDialog>
  );
}

function QuestionList({ lessonId, questions, onEdit, onDelete }) {
  const toggle = useApiMutation((question) => updateQuestion(question.id, { isActive: !question.isActive }), {
    invalidate: INVALIDATE,
    successMessage: (_data, question) => (question.isActive ? 'Đã ngừng dùng câu hỏi.' : 'Đã dùng lại câu hỏi.'),
  });
  const { listRef, move, announcement } = useReorder({
    items: questions,
    queryKey: ['questions', lessonId],
    save: (ids) => orderQuestions(lessonId, ids),
    nameOf: ({ prompt }) => prompt,
  });

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <ol ref={listRef} className={rowStyles.list}>
        {questions.map((question, index) => (
          <li key={question.id} className={rowStyles.row}>
            <span className={rowStyles.position}>{index + 1}</span>
            <div className={rowStyles.main}>
              <p>
                <strong>{question.prompt}</strong>
              </p>
              <p className={rowStyles.detail}>
                {QUESTION_TYPES[question.type]} - {question.points} điểm
              </p>
              <p className={rowStyles.detail}>Đáp án đúng: {question.options.find(({ isCorrect }) => isCorrect)?.content}</p>
            </div>
            <div className={rowStyles.side}>
              {question.isActive ? (
                <Badge tone="success" icon={CircleCheck}>
                  Đang dùng
                </Badge>
              ) : (
                <Badge>Ngừng dùng</Badge>
              )}
              <Button variant="ghost" disabled={toggle.isPending} onClick={() => toggle.mutate(question)} aria-label={`${question.isActive ? 'Ngừng dùng' : 'Dùng lại'}: ${question.prompt}`}>
                {question.isActive ? 'Ngừng dùng' : 'Dùng lại'}
              </Button>
              <ReorderButtons id={question.id} name={question.prompt} index={index} count={questions.length} onMove={move} />
              <IconButton icon={Pencil} label={`Sửa: ${question.prompt}`} onClick={() => onEdit(question)} />
              <IconButton icon={Trash2} label={`Xóa: ${question.prompt}`} onClick={() => onDelete(question)} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function QuestionManager({ lessonId, query }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  return (
    <Section
      title="Câu hỏi ôn tập"
      actions={
        <Button icon={Plus} onClick={() => setEditing('new')}>
          Thêm câu hỏi
        </Button>
      }
    >
      <QueryView query={query} isEmpty={(questions) => questions.length === 0} empty={<EmptyState title="Chưa có câu hỏi ôn tập">Học sinh làm ôn tập để hoàn thành bài học.</EmptyState>}>
        {(questions) => <QuestionList lessonId={lessonId} questions={questions} onEdit={setEditing} onDelete={setDeleting} />}
      </QueryView>
      {editing && <QuestionDialog lessonId={lessonId} question={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteQuestionDialog question={deleting} onClose={() => setDeleting(null)} />}
    </Section>
  );
}
