import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Form } from '../../../components/form.jsx';
import { UnsavedGuard } from '../../../components/unsaved-dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useForm } from '../../../hooks/use-form.js';
import { FormPanel, SaveBar } from '../../courses/components/form-panel.jsx';
import { saveSiteSection } from '../api/site-content-api.js';
import { knownPaths, problemsOf, toContent, toValues } from '../site-form.js';
import { fieldsOf } from '../site-sections.js';
import { SiteFields } from './site-fields.jsx';

export function SiteForm({ section, content }) {
  const fields = fieldsOf(section);
  const [initialValues] = useState(() => toValues(fields, content));
  const { values, isDirty, setValue, reset } = useForm(initialValues);
  const mutation = useApiMutation((body) => saveSiteSection(section.key, body), {
    invalidate: ['site-content'],
    toastError: false,
    successMessage: `Đã lưu ${section.label}. Trang giới thiệu đã cập nhật.`,
  });
  const errors = useFormErrors(mutation.error, knownPaths(fields, values));

  const submit = () => {
    if (!errors.check(problemsOf(fields, values))) return;
    mutation.mutate(toContent(fields, values), { onSuccess: (saved) => reset(toValues(fields, saved.content)) });
  };

  return (
    <Form onSubmit={submit} errors={errors.fields}>
      <UnsavedGuard isDirty={isDirty} />
      <Alert tone="error">{errors.form}</Alert>
      {section.groups.map((group) => (
        <FormPanel key={group.title} title={group.title} description={group.description}>
          <SiteFields fields={group.fields} values={values} errors={errors.fields} onChange={setValue} />
        </FormPanel>
      ))}
      <SaveBar isSticky={isDirty} note={isDirty ? 'Có thay đổi chưa lưu' : ''}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isDirty}>
          Lưu thay đổi
        </Button>
      </SaveBar>
    </Form>
  );
}
