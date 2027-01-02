import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField, TextareaField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { t } from '../../../i18n/i18n.js';
import { FormPanel, SaveBar } from '../../courses/components/form-panel.jsx';
import { saveSiteEnglish } from '../api/site-content-api.js';
import { countMissing, toEnglishContent, toEnglishValues } from '../site-english.js';
import { partIdOf } from '../site-sections.js';
import styles from './english-form.module.css';
import { Part } from './part-nav.jsx';

const LONG_TEXT = 40;
const MAX_LENGTH = 20_000;

function EnglishField({ text, value, onChange }) {
  const isLong = text.length > LONG_TEXT || text.includes('\n');
  const Control = isLong ? TextareaField : TextField;
  const label = (
    <span lang="vi" className={styles.source}>
      {text}
    </span>
  );
  return (
    <Control
      label={label}
      lang="en"
      className={styles.field}
      placeholder={t('Chưa dịch, trang đang hiện tiếng Việt')}
      maxLength={MAX_LENGTH}
      rows={isLong ? Math.min(8, Math.max(2, Math.ceil(text.length / 60))) : undefined}
      value={value}
      onChange={(event) => onChange(text, event.target.value)}
    />
  );
}

export function EnglishForm({ section, groups, saved }) {
  const texts = groups.flatMap((group) => group.texts);
  const [initialValues] = useState(() => toEnglishValues(texts, saved));
  const { values, isDirty, setValue, reset } = useForm(initialValues);
  // Giữ nguyên danh sách lúc bật lọc để ô đang gõ không biến mất.
  const [missingTexts, setMissingTexts] = useState(null);
  const mutation = useApiMutation((body) => saveSiteEnglish(section.key, body), {
    invalidate: ['site-content'],
    toastError: false,
    successMessage: t('Đã lưu bản tiếng Anh của {label}.', { label: section.label }),
  });
  const missing = countMissing(values);
  const shownGroups = missingTexts ? groups.map((group) => ({ ...group, texts: group.texts.filter((text) => missingTexts.has(text)) })).filter((group) => group.texts.length > 0) : groups;

  const submit = () => mutation.mutate(toEnglishContent(values), { onSuccess: ({ content }) => reset(toEnglishValues(texts, content)) });

  return (
    <Form onSubmit={submit} errors={{}}>
      <UnsavedGuard isDirty={isDirty} />
      <Alert tone="error">{mutation.error?.message}</Alert>
      <div className={styles.guide}>
        <p>{t('Sửa bản tiếng Anh bên cạnh từng câu tiếng Việt. Ô để trống sẽ dùng bản dịch có sẵn, chưa có thì trang hiện tiếng Việt.')}</p>
        {(missing > 0 || missingTexts) && (
          <CheckboxField
            label={t('Chỉ hiện {count} câu chưa dịch', { count: missingTexts?.size ?? missing })}
            checked={Boolean(missingTexts)}
            onChange={(event) => setMissingTexts(event.target.checked ? new Set(texts.filter((text) => !values[text].trim())) : null)}
          />
        )}
      </div>
      {shownGroups.map(({ id, title, texts: groupTexts }) => (
        <Part key={id} id={partIdOf(id)}>
          <FormPanel title={title}>
            <div className={styles.rows}>
              {groupTexts.map((text) => (
                <EnglishField key={text} text={text} value={values[text]} onChange={setValue} />
              ))}
            </div>
          </FormPanel>
        </Part>
      ))}
      <SaveBar isSticky={isDirty} note={isDirty ? t('Có thay đổi chưa lưu') : ''}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isDirty}>
          {t('Lưu bản tiếng Anh')}
        </Button>
      </SaveBar>
    </Form>
  );
}
