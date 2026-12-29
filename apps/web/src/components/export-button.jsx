import { Download } from 'lucide-react';
import { useApiMutation } from '../hooks/use-api-mutation.js';
import { saveFile } from '../utils/save-file.js';
import { Button } from './button.jsx';

export function ExportButton({ fetchFile, fallbackName }) {
  const mutation = useApiMutation(fetchFile, {
    successMessage: 'Đã tải tệp CSV về máy.',
    onSuccess: ({ blob, fileName }) => saveFile(blob, fileName ?? fallbackName),
  });
  return (
    <Button icon={Download} loading={mutation.isPending} onClick={() => mutation.mutate()}>
      Xuất CSV
    </Button>
  );
}
