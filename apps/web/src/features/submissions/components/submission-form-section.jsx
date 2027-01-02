import { useRef, useState } from 'react';
import { MessageSquareText, Pencil, Trash2, Upload } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { ConfirmDialog, Dialog, DialogActions } from '../../../components/dialog.jsx';
import { CheckboxField, SelectField, TextareaField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { saveSubmissionForm } from '../api/submissions-api.js';
import { useSubmissionForm } from '../hooks/use-submissions.js';
import { ITEM_TYPES, MAX_ITEMS } from '../submission-rules.js';
import { SubmissionItemList } from './submission-outline.jsx';
import styles from './submissions.module.css';

const CHANGED = ['submission-form', 'lesson', 'lessons', 'progress', 'students', 'lesson-stats', 'classes', 'class'];
const ADD = [
  { type: 'text', text: t('Thêm câu trả lời ngắn'), icon: MessageSquareText },
  { type: 'file', text: t('Thêm mục nộp tệp'), icon: Upload },
];

function FormDialog({ lessonId, form, onClose }) {
  const lastKey = useRef(0);
  const withKey = (item) => ({ ...item, key: `item-${(lastKey.current += 1)}` });
  const [isEnabled, setIsEnabled] = useState(form.isEnabled || form.items.length === 0);
  const [items, setItems] = useState(() => form.items.map(withKey));
  const [isDirty, setIsDirty] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const update = (next) => {
    setItems(next);
    setIsDirty(true);
  };
  const mutation = useApiMutation(
    () => saveSubmissionForm(lessonId, { isEnabled, items: items.map(({ id, type, prompt, isRequired }) => ({ ...(id && { id }), type, prompt: prompt.trim(), isRequired })) }),
    { invalidate: CHANGED, toastError: false, successMessage: t('Đã lưu yêu cầu nộp sản phẩm.'), onSuccess: onClose },
  );
  const errors = useFormErrors(mutation.error, []);
  const change = (key, patch) => update(items.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    update(next);
  };
  const submit = () => {
    const problems = Object.fromEntries(items.map(({ key, prompt }) => [key, !prompt.trim() && t('Nhập yêu cầu cho học sinh.')]));
    problems.items = isEnabled && items.length === 0 && t('Thêm ít nhất một yêu cầu.');
    if (errors.check(problems)) mutation.mutate();
  };
  const close = () => (isDirty ? setIsLeaving(true) : onClose());

  return (
    <Dialog title={t('Yêu cầu nộp sản phẩm')} onClose={close} busy={mutation.isPending} wide>
      <Form onSubmit={submit} errors={errors.fields}>
        <CheckboxField
          label={t('Học sinh phải nộp sản phẩm ở bài này')}
          hint={t('Bật thì học sinh nộp đủ các mục bắt buộc mới hoàn thành bài. Nộp là được tính, không chờ đánh giá.')}
          checked={isEnabled}
          onChange={(event) => {
            setIsEnabled(event.target.checked);
            setIsDirty(true);
          }}
        />
        {items.length > 0 && (
          <ol className={styles.editor}>
            {items.map((item, index) => (
              <li key={item.key} className={styles.editorItem}>
                <div className={styles.editorHead}>
                  <strong>{t('Yêu cầu {index}', { index: index + 1 })}</strong>
                  <div className={styles.editorTools}>
                    <ReorderButtons id={item.key} name={t('Yêu cầu {index}', { index: index + 1 })} index={index} count={items.length} onMove={move} />
                    <IconButton icon={Trash2} label={t('Xóa yêu cầu {index}', { index: index + 1 })} onClick={() => update(items.filter(({ key }) => key !== item.key))} />
                  </div>
                </div>
                <TextareaField
                  label={item.type === 'text' ? t('Câu hỏi') : t('Học sinh cần nộp gì')}
                  required
                  rows={2}
                  maxLength={1000}
                  placeholder={item.type === 'text' ? t('Ví dụ: Robot của em đi được bao xa?') : t('Ví dụ: Chụp ảnh robot đã lắp xong')}
                  value={item.prompt}
                  error={errors.fields[item.key]}
                  onChange={(event) => change(item.key, { prompt: event.target.value })}
                />
                <div className={styles.editorOptions}>
                  <SelectField label={t('Cách trả lời')} options={Object.entries(ITEM_TYPES)} value={item.type} onChange={(event) => change(item.key, { type: event.target.value })} />
                  <CheckboxField label={t('Bắt buộc')} checked={item.isRequired} onChange={(event) => change(item.key, { isRequired: event.target.checked })} />
                </div>
              </li>
            ))}
          </ol>
        )}
        {items.length < MAX_ITEMS && (
          <div className={styles.pickers}>
            {ADD.map(({ type, text, icon }) => (
              <Button key={type} icon={icon} onClick={() => update([...items, withKey({ type, prompt: '', isRequired: true })])}>
                {text}
              </Button>
            ))}
          </div>
        )}
        <Alert tone="error">{errors.fields.items ?? errors.form}</Alert>
        <DialogActions>
          <Button onClick={close} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {t('Lưu yêu cầu')}
          </Button>
        </DialogActions>
      </Form>
      {isLeaving && (
        <ConfirmDialog title={t('Đóng khi chưa lưu?')} confirmLabel={t('Bỏ thay đổi')} cancelLabel={t('Ở lại')} danger onConfirm={onClose} onClose={() => setIsLeaving(false)}>
          <p>{t('Những yêu cầu bạn vừa soạn sẽ bị mất.')}</p>
        </ConfirmDialog>
      )}
    </Dialog>
  );
}

export function SubmissionFormSection({ lessonId }) {
  const [isOpen, setIsOpen] = useState(false);
  const query = useSubmissionForm(lessonId);
  const hasItems = query.data?.items.length > 0;
  return (
    <Section
      title={t('Nộp sản phẩm')}
      description={t('Học sinh trả lời câu hỏi ngắn và nộp ảnh, video hoặc tệp ngay trong bài. Giáo viên xem và đánh giá ở trang Chấm bài.')}
      actions={
        query.isSuccess && (
          <Button icon={Pencil} onClick={() => setIsOpen(true)}>
            {hasItems ? t('Sửa yêu cầu nộp') : t('Soạn yêu cầu nộp')}
          </Button>
        )
      }
    >
      <QueryView query={query}>
        {(form) => (
          <>
            {form.items.length === 0 ? (
              <p className={styles.none}>{t('Bài này không yêu cầu nộp sản phẩm.')}</p>
            ) : (
              <div className={styles.summary}>
                <div>{form.isEnabled ? <Badge tone="success">{t('Đang bật')}</Badge> : <Badge tone="warm">{t('Đang tắt, học sinh không thấy')}</Badge>}</div>
                <SubmissionItemList items={form.items} />
              </div>
            )}
            {isOpen && <FormDialog lessonId={lessonId} form={form} onClose={() => setIsOpen(false)} />}
          </>
        )}
      </QueryView>
    </Section>
  );
}
