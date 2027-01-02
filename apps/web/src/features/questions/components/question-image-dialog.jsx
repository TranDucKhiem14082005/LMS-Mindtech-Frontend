import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { FileUpload, IMAGE_RULES } from '../../../components/file-upload.jsx';
import { t } from '../../../i18n/i18n.js';
import { deleteQuestionImage, questionImageUrl, uploadQuestionImage } from '../api/questions-api.js';
import { QuestionImage } from './question-image.jsx';

export function QuestionImageDialog({ question, version, onChanged, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);
  return (
    <>
      <Dialog title={t('Ảnh câu hỏi')} onClose={onClose}>
        <p>
          <strong>{question.prompt}</strong>
        </p>
        {question.hasImage && <QuestionImage src={questionImageUrl(question.id, version)} />}
        <FileUpload
          label={question.hasImage ? t('Thay ảnh') : t('Tải ảnh lên')}
          hint={t('jpg, png, webp hoặc gif, tối đa 5 MB')}
          rules={IMAGE_RULES}
          upload={(file, options) => uploadQuestionImage(question.id, file, options)}
          invalidate={['questions']}
          successMessage={t('Đã lưu ảnh câu hỏi.')}
          onUploaded={onChanged}
        />
        <DialogActions>
          {question.hasImage && (
            <Button icon={Trash2} onClick={() => setIsDeleting(true)}>
              {t('Xóa ảnh')}
            </Button>
          )}
          <Button onClick={onClose}>{t('Xong')}</Button>
        </DialogActions>
      </Dialog>
      {isDeleting && (
        <DeleteDialog
          title={t('Xóa ảnh câu hỏi?')}
          name={question.prompt}
          confirmLabel={t('Xóa ảnh')}
          remove={() => deleteQuestionImage(question.id)}
          invalidate={['questions']}
          successMessage={t('Đã xóa ảnh câu hỏi.')}
          onDeleted={onChanged}
          onClose={() => setIsDeleting(false)}
        >
          <p>{t('Học sinh sẽ không thấy ảnh này ở các lượt làm mới.')}</p>
        </DeleteDialog>
      )}
    </>
  );
}
