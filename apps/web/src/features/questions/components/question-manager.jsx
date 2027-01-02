import { useState } from 'react';
import { CircleCheck, CircleOff, Eye, Image, Pencil, Plus, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { cx } from '../../../utils/class-names.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import rowStyles from '../../lessons/components/lesson-rows.module.css';
import { describeAnswer } from '../question-rules.js';
import { TYPE_DETAILS } from '../question-types.js';
import { deleteQuestion, orderQuestions, updateQuestion } from '../api/questions-api.js';
import { QuestionDialog } from './question-dialog.jsx';
import { QuestionImageDialog } from './question-image-dialog.jsx';
import { QuestionViewDialog } from './question-view-dialog.jsx';
import styles from './question-manager.module.css';

const INVALIDATE = ['questions', 'lessons', 'lesson', 'lesson-stats'];
const promptOf = ({ prompt }) => prompt;

function DeleteQuestionDialog({ question, onClose }) {
  return (
    <DeleteDialog title="Xóa câu hỏi?" name={question.prompt} confirmLabel="Xóa câu hỏi" remove={() => deleteQuestion(question.id)} invalidate={INVALIDATE} successMessage="Đã xóa câu hỏi." onClose={onClose}>
      <p>Lịch sử làm bài của học sinh vẫn giữ nguyên. Muốn tạm dừng thì chọn "Ngừng dùng".</p>
    </DeleteDialog>
  );
}

function QuestionInfo({ question }) {
  const { type, points, hasImage, explanation } = question;
  const { icon: Icon } = TYPE_DETAILS[type];
  const isEssay = type === 'essay';
  return (
    <>
      <p className={cx(rowStyles.detail, styles.type)}>
        <Icon size={18} aria-hidden="true" />
        {[QUESTION_TYPES[type], `${points} điểm`, hasImage && 'Có ảnh', explanation && (isEssay ? 'Có gợi ý đáp án' : 'Có giải thích')].filter(Boolean).join(' - ')}
      </p>
      <p className={cx(rowStyles.detail, styles.answer)}>{isEssay ? 'Chấm tay ở trang "Chấm bài"' : `Đáp án đúng: ${describeAnswer(question)}`}</p>
    </>
  );
}

function summarize(questions, quizQuestionCount) {
  const active = questions.filter(({ isActive }) => isActive);
  const count = active.length === questions.length ? `${questions.length} câu đang dùng` : `${active.length}/${questions.length} câu đang dùng`;
  const points = active.reduce((sum, question) => sum + question.points, 0);
  const isRandom = quizQuestionCount && quizQuestionCount < active.length;
  return (
    <>
      <span>{isRandom ? `${count}.` : `${count}, tổng ${points} điểm.`}</span>
      {isRandom && <> <span>Mỗi lượt làm lấy ngẫu nhiên {quizQuestionCount} câu trong các câu đang dùng.</span></>}
    </>
  );
}

function QuestionList({ lessonId, questions, onOpen }) {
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
            <div className={rowStyles.body}>
              <div className={rowStyles.main}>
                <p>
                  <strong>{question.prompt}</strong>
                </p>
                <QuestionInfo question={question} />
              </div>
              <div className={rowStyles.tags}>
                {question.isActive ? (
                  <Badge tone="success" icon={CircleCheck}>
                    Đang dùng
                  </Badge>
                ) : (
                  <Badge>Ngừng dùng</Badge>
                )}
              </div>
            </div>
            <div className={cx(rowStyles.side, rowStyles.flush)}>
              <ReorderButtons id={question.id} name={question.prompt} index={index} count={questions.length} onMove={move} />
              <IconButton icon={Pencil} label={`Sửa: ${question.prompt}`} onClick={() => onOpen('form', question)} />
              <ActionMenu
                label={`Thao tác: ${question.prompt}`}
                items={[
                  { label: 'Xem câu hỏi', icon: Eye, onSelect: () => onOpen('view', question) },
                  { label: 'Ảnh câu hỏi', icon: Image, onSelect: () => onOpen('image', question) },
                  {
                    label: question.isActive ? 'Ngừng dùng' : 'Dùng lại',
                    icon: question.isActive ? CircleOff : CircleCheck,
                    disabled: toggle.isPending,
                    onSelect: () => toggle.mutate(question),
                  },
                  { label: 'Xóa câu hỏi', icon: Trash2, danger: true, onSelect: () => onOpen('delete', question) },
                ]}
              />
            </div>
          </>
        )}
      </SortableList>
    </>
  );
}

export function QuestionManager({ lessonId, query, quizQuestionCount }) {
  const [{ dialog, target }, setOpen] = useState({});
  const [imageVersion, setImageVersion] = useState(0);
  const open = (name, question) => setOpen({ dialog: name, target: question });
  const close = () => setOpen({});
  const current = query.data?.find(({ id }) => id === target?.id) ?? target;
  return (
    <Section
      title="Câu hỏi ôn tập"
      description={query.data?.length > 0 && summarize(query.data, quizQuestionCount)}
      actions={
        <Button icon={Plus} onClick={() => open('form')}>
          Thêm câu hỏi
        </Button>
      }
    >
      <QueryView query={query} isEmpty={(questions) => questions.length === 0} empty={<EmptyState title="Chưa có câu hỏi ôn tập">Học sinh làm ôn tập để hoàn thành bài học.</EmptyState>}>
        {(questions) => <QuestionList lessonId={lessonId} questions={questions} onOpen={open} />}
      </QueryView>
      {dialog === 'view' && <QuestionViewDialog question={current} imageVersion={imageVersion} onEdit={() => open('form', current)} onClose={close} />}
      {dialog === 'form' && <QuestionDialog lessonId={lessonId} question={target} onAddImage={(question) => open('image', question)} onClose={close} />}
      {dialog === 'image' && <QuestionImageDialog question={current} version={imageVersion} onChanged={() => setImageVersion(Date.now())} onClose={close} />}
      {dialog === 'delete' && <DeleteQuestionDialog question={target} onClose={close} />}
    </Section>
  );
}
