import { QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { useSubmissionForm } from '../hooks/use-submissions.js';
import { ITEM_TYPES } from '../submission-rules.js';
import styles from './submissions.module.css';

export function SubmissionItemList({ items }) {
  return (
    <ol className={styles.outline}>
      {items.map(({ id, type, prompt, isRequired }, index) => (
        <li key={id}>
          <p className={styles.prompt}>{`${index + 1}. ${prompt}`}</p>
          <p className={styles.detail}>{`${ITEM_TYPES[type]}, ${isRequired ? t('bắt buộc') : t('không bắt buộc')}`}</p>
        </li>
      ))}
    </ol>
  );
}

// Giáo viên và Admin xem học sinh phải nộp những gì.
export function SubmissionOutline({ lesson }) {
  const query = useSubmissionForm(lesson.id);
  return <QueryView query={query}>{({ items }) => <SubmissionItemList items={items} />}</QueryView>;
}
