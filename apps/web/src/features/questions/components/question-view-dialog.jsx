import { ArrowRight, CircleCheck, CircleX, Pencil } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { cx } from '../../../utils/class-names.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import { questionImageUrl } from '../api/questions-api.js';
import { explanationLabel, splitAnswers } from '../question-rules.js';
import { BlankPrompt } from './blank-prompt.jsx';
import { QuestionImage } from './question-image.jsx';
import styles from './question-view-dialog.module.css';

const LIST_LABELS = { short_answer: 'Các đáp án được chấp nhận', matching: 'Các cặp ghép đúng', fill_blank: 'Đáp án của từng ô trống', ordering: 'Thứ tự đúng', true_false_group: 'Các ý' };
const NUMBERED_TYPES = ['fill_blank', 'ordering'];
const CHOICE_TYPES = ['single_choice', 'true_false', 'multiple_choice', 'short_answer'];

function OptionRow({ type, option: { content, matchContent, isCorrect }, number }) {
  const isMarked = isCorrect && CHOICE_TYPES.includes(type);
  return (
    <li className={cx(styles.option, isMarked && styles.correct)}>
      {NUMBERED_TYPES.includes(type) && <span className={styles.number}>{number}</span>}
      <span className={styles.content}>{type === 'fill_blank' ? splitAnswers(content).join(' hoặc ') : content}</span>
      {type === 'matching' && (
        <span className={styles.match}>
          <ArrowRight size={20} role="img" aria-label="ghép với" />
          {matchContent}
        </span>
      )}
      {isMarked && (
        <Badge tone="success" icon={CircleCheck}>
          Đáp án đúng
        </Badge>
      )}
      {type === 'true_false_group' && (
        <Badge tone={isCorrect ? 'success' : 'error'} icon={isCorrect ? CircleCheck : CircleX}>
          {isCorrect ? 'Đúng' : 'Sai'}
        </Badge>
      )}
    </li>
  );
}

export function QuestionViewDialog({ question, imageVersion, onEdit, onClose }) {
  const { type } = question;
  return (
    <Dialog title="Xem câu hỏi" onClose={onClose} wide>
      <p className={styles.prompt}>{type === 'fill_blank' ? <BlankPrompt prompt={question.prompt} /> : question.prompt}</p>
      {question.hasImage && <QuestionImage src={questionImageUrl(question.id, imageVersion)} />}
      {type === 'essay' ? (
        <Alert>Giáo viên của lớp hoặc Admin chấm tay ở trang "Chấm bài".</Alert>
      ) : (
        <ol className={styles.options} aria-label={LIST_LABELS[type] ?? 'Các lựa chọn'}>
          {question.options.map((option, index) => (
            <OptionRow key={option.id} type={type} option={option} number={index + 1} />
          ))}
        </ol>
      )}
      <DetailList
        items={[
          ['Dạng câu hỏi', QUESTION_TYPES[type]],
          ['Điểm', question.points],
          [explanationLabel(type), question.explanation && <span className={styles.explanation}>{question.explanation}</span>],
          ['Trạng thái', question.isActive ? 'Đang dùng' : 'Ngừng dùng'],
        ]}
      />
      <DialogActions>
        <Button variant="primary" icon={Pencil} onClick={onEdit}>
          Sửa câu hỏi
        </Button>
      </DialogActions>
    </Dialog>
  );
}
