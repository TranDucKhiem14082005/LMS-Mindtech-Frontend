import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { SelectField, TextareaField } from '../../../components/fields.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { splitErrors } from '../../../utils/form-errors.js';
import { formatDateTime } from '../../../utils/format.js';
import { CONSULTATION_STATUS, toOptions } from '../../../utils/labels.js';
import { updateConsultation } from '../api/consultations-api.js';

export function ConsultationDialog({ request, onClose }) {
  const [status, setStatus] = useState(request.status);
  const [note, setNote] = useState(request.note);
  const mutation = useApiMutation(() => updateConsultation(request.id, { status, note }), {
    invalidate: ['consultations', 'dashboard'],
    toastError: false,
    successMessage: () => t('Đã cập nhật đăng ký của {parentName}.', { parentName: request.parentName }),
    onSuccess: onClose,
  });
  const errors = splitErrors(mutation.error, ['status', 'note']);
  const details = [
    [t('Điện thoại'), <a key="phone" href={`tel:${request.phone.replace(/[^+\d]/g, '')}`}>{request.phone}</a>],
    [t('Học sinh'), request.studentName],
    ['Email', request.email && <a key="email" href={`mailto:${request.email}`}>{request.email}</a>],
    [t('Khóa quan tâm'), request.course?.name],
    [t('Lời nhắn'), request.message],
    [t('Gửi lúc'), formatDateTime(request.createdAt)],
  ];

  return (
    <Dialog title={request.parentName} onClose={onClose} busy={mutation.isPending}>
      <DetailList items={details} />
      <SelectField label={t('Trạng thái')} options={toOptions(CONSULTATION_STATUS)} value={status} error={errors.fields.status} onChange={(event) => setStatus(event.target.value)} />
      <TextareaField label={t('Ghi chú của trung tâm')} value={note} maxLength={2000} error={errors.fields.note} onChange={(event) => setNote(event.target.value)} />
      <Alert tone="error">{errors.form}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          {t('Hủy')}
        </Button>
        <Button variant="primary" loading={mutation.isPending} onClick={() => mutation.mutate()}>
          {t('Lưu')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
