import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { SelectField, TextareaField } from '../../../components/fields.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { splitErrors } from '../../../utils/form-errors.js';
import { formatDateTime } from '../../../utils/format.js';
import { CONSULTATION_STATUS, toOptions } from '../../../utils/labels.js';
import { updateConsultation } from '../api/consultations-api.js';
import styles from './consultation-dialog.module.css';

export function ConsultationDialog({ request, onClose }) {
  const [status, setStatus] = useState(request.status);
  const [note, setNote] = useState(request.note);
  const mutation = useApiMutation(() => updateConsultation(request.id, { status, note }), {
    invalidate: ['consultations'],
    toastError: false,
    successMessage: () => `Đã cập nhật đăng ký của ${request.parentName}.`,
    onSuccess: onClose,
  });
  const errors = splitErrors(mutation.error, ['status', 'note']);
  const details = [
    ['Điện thoại', <a key="phone" href={`tel:${request.phone.replace(/[^+\d]/g, '')}`}>{request.phone}</a>],
    ['Học sinh', request.studentName],
    ['Email', request.email && <a key="email" href={`mailto:${request.email}`}>{request.email}</a>],
    ['Khóa quan tâm', request.course?.name],
    ['Lời nhắn', request.message],
    ['Gửi lúc', formatDateTime(request.createdAt)],
  ].filter(([, value]) => value);

  return (
    <Dialog title={request.parentName} onClose={onClose} busy={mutation.isPending}>
      <dl className={styles.details}>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <SelectField label="Trạng thái" options={toOptions(CONSULTATION_STATUS)} value={status} error={errors.fields.status} onChange={(event) => setStatus(event.target.value)} />
      <TextareaField label="Ghi chú của trung tâm" value={note} maxLength={2000} error={errors.fields.note} onChange={(event) => setNote(event.target.value)} />
      <Alert tone="error">{errors.form}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Hủy
        </Button>
        <Button variant="primary" loading={mutation.isPending} onClick={() => mutation.mutate()}>
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  );
}
