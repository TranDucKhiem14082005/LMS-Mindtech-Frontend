import { useState } from 'react';
import { CircleCheck, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import rowStyles from '../../lessons/components/lesson-rows.module.css';
import { deleteQuestion, orderQuestions, updateQuestion } from '../api/questions-api.js';
import { QuestionDialog } from './question-dialog.jsx';
import { QuestionViewDialog } from './question-view-dialog.jsx';

const INVALIDATE = ['questions', 'lessons', 'lesson'];
const promptOf = ({ prompt }) => prompt;

function DeleteQuestionDialog({ question, onClose }) {
  return (
    <DeleteDialog title="Xóa câu hỏi?" name={question.prompt} confirmLabel="Xóa câu hỏi" remove={() => deleteQuestion(question.id)} invalidate={INVALIDATE} successMessage="Đã xóa câu hỏi." onClose={onClose}>
      <p>Lịch sử làm bài của học sinh vẫn giữ nguyên. Muốn tạm dừng thì chọn "Ngừng dùng".</p>
    </DeleteDialog>
  );
}

function QuestionList({ lessonId, questions, onView, onEdit, onDelete }) {
  const toggle = useApiMutation((question) => updateQuestion(question.id, { isActive: !question.isActive }), {
    invalidate: INVALIDATE,
    successMessage: (_data, question) => (question.isActive ? 'Đã ngừng dùng câu hỏi.' : 'Đã dùng lại câu hỏi.'),
  });
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: questions,
    queryKey: ['questions', lessonId],
    save: (ids) => orderQuestions(lessonId, ids),
    nameOf: promptOf,
  });

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <SortableList items={questions} nameOf={promptOf} onMove={(from, to) => moveTo(from, to)} listRef={listRef} className={rowStyles.list} rowClassName={rowStyles.row} disabled={isSaving}>
        {(question, index, handle) => (
          <>
            {handle}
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
              <IconButton icon={Eye} label={`Xem: ${question.prompt}`} onClick={() => onView(question)} />
              <IconButton icon={Pencil} label={`Sửa: ${question.prompt}`} onClick={() => onEdit(question)} />
              <IconButton icon={Trash2} label={`Xóa: ${question.prompt}`} onClick={() => onDelete(question)} />
            </div>
          </>
        )}
      </SortableList>
    </>
  );
}

export function QuestionManager({ lessonId, query }) {
  const [viewing, setViewing] = useState(null);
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
        {(questions) => <QuestionList lessonId={lessonId} questions={questions} onView={setViewing} onEdit={setEditing} onDelete={setDeleting} />}
      </QueryView>
      {viewing && (
        <QuestionViewDialog
          question={viewing}
          onEdit={() => {
            setEditing(viewing);
            setViewing(null);
          }}
          onClose={() => setViewing(null)}
        />
      )}
      {editing && <QuestionDialog lessonId={lessonId} question={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteQuestionDialog question={deleting} onClose={() => setDeleting(null)} />}
    </Section>
  );
}
