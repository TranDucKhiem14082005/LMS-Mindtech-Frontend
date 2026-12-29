import { CircleCheck, Pencil } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { cx } from '../../../utils/class-names.js';
import { QUESTION_TYPES } from '../../../utils/labels.js';
import styles from './question-view-dialog.module.css';

export function QuestionViewDialog({ question, onEdit, onClose }) {
  return (
    <Dialog title="Xem câu hỏi" onClose={onClose} wide>
      <p className={styles.prompt}>{question.prompt}</p>
      <ol className={styles.options} aria-label="Các lựa chọn">
        {question.options.map(({ id, content, isCorrect }) => (
          <li key={id} className={cx(styles.option, isCorrect && styles.correct)}>
            <span className={styles.content}>{content}</span>
            {isCorrect && (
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
