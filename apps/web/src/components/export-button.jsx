import { Download } from 'lucide-react';
import { useApiMutation } from '../hooks/use-api-mutation.js';
import { t } from '../i18n/i18n.js';
import { saveFile } from '../utils/save-file.js';
import { Button } from './button.jsx';

export function ExportButton({ fetchFile, fallbackName }) {
  const mutation = useApiMutation(fetchFile, {
    successMessage: t('Đã tải tệp CSV về máy.'),
    onSuccess: ({ blob, fileName }) => saveFile(blob, fileName ?? fallbackName),
  });
  return (
    <Button icon={Download} loading={mutation.isPending} onClick={() => mutation.mutate()}>
      {t('Xuất CSV')}
    </Button>
  );
}
