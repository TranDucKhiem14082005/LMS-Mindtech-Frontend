import { useEffect, useId, useRef, useState } from 'react';
import { PackageCheck, RotateCcw, Send } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { TextareaField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { saveDraft, submitWork } from '../api/submissions-api.js';
import { useDraftSaver } from '../hooks/use-draft-saver.js';
import { useMySubmission } from '../hooks/use-submissions.js';
import { MAX_TEXT } from '../submission-rules.js';
import { FilePicker } from './file-picker.jsx';
import { SubmissionAnswers } from './submission-answers.jsx';
import { SubmissionBadge } from './submission-badge.jsx';
import { SubmissionComment, SubmissionHistory } from './submission-history.jsx';
import styles from './submissions.module.css';

export const SUBMISSION_ANCHOR = 'nop-san-pham';
const SUBMITTED = ['submission', 'lesson', 'lessons', 'course', 'courses', 'progress', 'dashboard'];
const DRAFT_NOTES = { idle: t('Phần em đang làm được tự lưu.'), saving: t('Đang lưu...'), saved: t('Đã lưu phần đang làm.'), failed: t('Chưa lưu được, hệ thống sẽ thử lại khi em gõ tiếp hoặc nộp bài.') };

function SubmissionForm({ lessonId, items, draft }) {
  const answerOf = new Map(draft?.answers.map((answer) => [answer.itemId, answer]));
  const [texts, setTexts] = useState(() => Object.fromEntries(items.filter(({ type }) => type === 'text').map(({ id }) => [id, answerOf.get(id)?.text ?? ''])));
  const [busyItems, setBusyItems] = useState([]);
  const saver = useDraftSaver(lessonId);
  const textOf = (id) => texts[id] ?? '';
  const filesOf = (id) => answerOf.get(id)?.files ?? [];
  const mutation = useApiMutation(
    async () => {
      await saver.settle();
      return submitWork(lessonId, items.filter(({ type }) => type === 'text').map(({ id }) => ({ itemId: id, text: textOf(id) })));
    },
    { invalidate: SUBMITTED, toastError: false, successMessage: t('Em đã nộp sản phẩm.') },
  );
  const errors = useFormErrors(mutation.error, items.map(({ id }) => id));
  const isUploading = busyItems.length > 0;
  const submit = () => {
    const problems = items.map(({ id, type, isRequired }) => {
      if (!isRequired) return [id, false];
      return [id, type === 'text' ? !textOf(id).trim() && t('Em chưa trả lời câu này.') : filesOf(id).length === 0 && t('Em chưa nộp tệp cho mục này.')];
    });
    if (errors.check(Object.fromEntries(problems))) mutation.mutate();
  };

  return (
    <Form onSubmit={submit} errors={errors.fields}>
      {items.map((item, index) => {
        const label = `${index + 1}. ${item.prompt}`;
        if (item.type === 'file') {
          return (
            <FilePicker
              key={item.id}
              lessonId={lessonId}
              item={item}
              label={label}
              files={filesOf(item.id)}
              error={filesOf(item.id).length === 0 ? errors.fields[item.id] : undefined}
              disabled={mutation.isPending}
              onBusyChange={(id, isBusy) => setBusyItems((current) => (isBusy ? [...current, id] : current.filter((other) => other !== id)))}
            />
          );
        }
        return (
          <TextareaField
            key={item.id}
            label={label}
            required={item.isRequired}
            rows={3}
            maxLength={MAX_TEXT}
            disabled={mutation.isPending}
            value={textOf(item.id)}
            error={errors.fields[item.id]}
            onChange={({ target: { value } }) => {
              setTexts((current) => ({ ...current, [item.id]: value }));
              saver.change(item.id, value);
            }}
          />
        );
      })}
      <Alert tone="error">{errors.form}</Alert>
      <div className={styles.submit}>
        <Button type="submit" variant="primary" size="large" icon={Send} loading={mutation.isPending} disabled={isUploading}>
          {t('Nộp sản phẩm')}
        </Button>
        <p className={styles.detail} role="status">
          {isUploading ? t('Đợi tệp tải xong rồi nộp nhé.') : DRAFT_NOTES[saver.status]}
        </p>
      </div>
    </Form>
  );
}

function Submitted({ lessonId, submission }) {
  const isRedo = submission.status === 'redo';
  const restart = useApiMutation(() => saveDraft(lessonId, []), { invalidate: ['submission'] });
  return (
    <>
      <div className={styles.state}>
        <SubmissionBadge submission={submission} />
        <span className={styles.detail}>{t('Nộp {submittedAt}', { submittedAt: formatDateTime(submission.submittedAt) })}</span>
      </div>
      <SubmissionComment submission={submission} />
      <SubmissionAnswers answers={submission.answers} />
      <div>
        <Button variant={isRedo ? 'primary' : 'secondary'} size="large" icon={RotateCcw} loading={restart.isPending} onClick={() => restart.mutate()}>
          {isRedo ? t('Sửa và nộp lại') : t('Nộp lại bài khác')}
        </Button>
      </div>
    </>
  );
}

function PanelBody({ lessonId, data: { isEnabled, items, draft, submissions } }) {
  const [latest, ...older] = submissions;
  const isEditing = isEnabled && (draft || !latest);
  const past = isEditing ? submissions : older;
  return (
    <>
      {isEditing ? (
        <>
          {latest?.status === 'redo' && <Alert tone="warning">{t('Giáo viên muốn em làm lại. Em xem nhận xét, sửa rồi nộp lại nhé.')}</Alert>}
          {latest && <SubmissionComment submission={latest} />}
          {latest && <p className={styles.detail}>{t('Bài em đã nộp vẫn được giữ cho tới khi em nộp bài mới.')}</p>}
          <SubmissionForm key={latest?.id ?? 'first'} lessonId={lessonId} items={items} draft={draft} />
        </>
      ) : (
        latest && <Submitted lessonId={lessonId} submission={latest} />
      )}
      {past.length > 0 && (
        <div>
          <h3 className={styles.subheading}>{t('Các lần đã nộp')}</h3>
          <SubmissionHistory submissions={past} />
        </div>
      )}
    </>
  );
}

export function SubmissionPanel({ lessonId }) {
  const query = useMySubmission(lessonId);
  const titleId = useId();
  const ref = useRef(null);
  const { hash } = useLocation();
  const isLinked = hash === `#${SUBMISSION_ANCHOR}`;
  useEffect(() => {
    if (!isLinked || !query.isSuccess) return;
    ref.current.scrollIntoView?.();
    ref.current.focus({ preventScroll: true });
  }, [isLinked, query.isSuccess]);

  return (
    <section ref={ref} id={SUBMISSION_ANCHOR} tabIndex={-1} className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.heading}>
        <span className={styles.circle}>
          <PackageCheck size={24} aria-hidden="true" />
        </span>
        {t('Nộp sản phẩm')}
      </h2>
      <QueryView query={query}>{(data) => <PanelBody lessonId={lessonId} data={data} />}</QueryView>
    </section>
  );
}
