import { useState } from 'react';
import { EyeOff } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Form } from '../../../components/form.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useForm } from '../../../hooks/use-form.js';
import { t } from '../../../i18n/i18n.js';
import { FieldRow, FormPanel, SaveBar } from '../../courses/components/form-panel.jsx';
import { saveSiteSection } from '../api/site-content-api.js';
import { knownPaths, problemsOf, toContent, toValues } from '../site-form.js';
import { fieldsOf, partIdOf } from '../site-sections.js';
import { Part } from './part-nav.jsx';
import { SiteFields } from './site-fields.jsx';
import styles from './site-form.module.css';

export function SiteForm({ section, content }) {
  const fields = fieldsOf(section);
  const [initialValues] = useState(() => toValues(fields, content));
  const { values, isDirty, setValue, reset } = useForm(initialValues);
  const mutation = useApiMutation((body) => saveSiteSection(section.key, body), {
    invalidate: ['site-content'],
    toastError: false,
    successMessage: t('Đã lưu {label}. Trang giới thiệu đã cập nhật.', { label: section.label }),
  });
  const errors = useFormErrors(mutation.error, knownPaths(fields, values));

  const isHidden = (id) => values.sections?.some(({ key, isVisible }) => key === id && !isVisible);

  const submit = () => {
    if (!errors.check(problemsOf(fields, values))) return;
    mutation.mutate(toContent(fields, values), { onSuccess: (saved) => reset(toValues(fields, saved.content)) });
  };

  return (
    <Form onSubmit={submit} errors={errors.fields}>
      <UnsavedGuard isDirty={isDirty} />
      <Alert tone="error">{errors.form}</Alert>
      {section.groups.map(({ id, title, description, fields: groupFields, isGrid }) => {
        const body = <SiteFields fields={groupFields} values={values} errors={errors.fields} onChange={setValue} />;
        return (
          <Part key={id} id={partIdOf(id)}>
            <FormPanel title={title} description={description}>
              {isHidden(id) && (
                <p className={styles.hiddenNote}>
                  <EyeOff size={20} aria-hidden="true" />
                  {t('Khối này đang ẩn trên trang. Bật lại ở Bố cục trang.')}
                </p>
              )}
              {isGrid ? <FieldRow>{body}</FieldRow> : body}
            </FormPanel>
          </Part>
        );
      })}
      <SaveBar isSticky={isDirty} note={isDirty ? t('Có thay đổi chưa lưu') : ''}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isDirty}>
          {t('Lưu thay đổi')}
        </Button>
      </SaveBar>
    </Form>
  );
}
