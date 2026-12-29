import { ArrowRight, CircleCheck, Pencil } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { cx } from '../../../utils/class-names.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import { questionImageUrl } from '../api/questions-api.js';
import { QuestionImage } from './question-image.jsx';
import styles from './question-view-dialog.module.css';

const LIST_LABELS = { short_answer: 'Các đáp án được chấp nhận', matching: 'Các cặp ghép đúng' };

export function QuestionViewDialog({ question, imageVersion, onEdit, onClose }) {
  return (
    <Dialog title="Xem câu hỏi" onClose={onClose} wide>
      <p className={styles.prompt}>{question.prompt}</p>
      {question.hasImage && <QuestionImage src={questionImageUrl(question.id, imageVersion)} />}
      <ol className={styles.options} aria-label={LIST_LABELS[question.type] ?? 'Các lựa chọn'}>
        {question.options.map(({ id, content, matchContent, isCorrect }) => (
          <li key={id} className={cx(styles.option, isCorrect && question.type !== 'matching' && styles.correct)}>
            <span className={styles.content}>{content}</span>
            {question.type === 'matching' && (
              <span className={styles.match}>
                <ArrowRight size={20} role="img" aria-label="ghép với" />
                {matchContent}
              </span>
            )}
            {isCorrect && question.type !== 'matching' && (
              <Badge tone="success" icon={CircleCheck}>
                Đáp án đúng
              </Badge>
            )}
          </li>
        ))}
      </ol>
      <DetailList
        items={[
          ['Dạng câu hỏi', QUESTION_TYPES[question.type]],
          ['Điểm', question.points],
          ['Giải thích đáp án', question.explanation && <span className={styles.explanation}>{question.explanation}</span>],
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
