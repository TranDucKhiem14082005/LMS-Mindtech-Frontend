import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { ConfirmDialog, Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { FieldRow } from '../../courses/components/form-panel.jsx';
import { createChange, deleteChange, updateExtra } from '../api/schedule-api.js';
import { formatFullDay, formatTimes, isDay } from '../calendar-dates.js';
import { SCHEDULE_QUERIES } from '../hooks/use-schedule.js';

const FIELDS = ['date', 'startTime', 'endTime', 'note'];
const originalOf = ({ originalDate, originalStartTime }) => ({ originalDate, originalStartTime });

export const checkTimes = ({ startTime, endTime }) => ({
  startTime: !startTime && 'Nhập giờ bắt đầu.',
  endTime: !endTime ? 'Nhập giờ kết thúc.' : startTime && endTime <= startTime && 'Giờ kết thúc phải sau giờ bắt đầu.',
});

const MODES = {
  move: { title: 'Đổi buổi học', submit: 'Lưu buổi mới', done: 'Đã đổi buổi học.', save: (classId, body, session) => createChange(classId, { ...originalOf(session), ...body }) },
  add: { title: 'Thêm buổi bù', submit: 'Thêm buổi', done: 'Đã thêm buổi bù.', save: createChange },
  edit: { title: 'Sửa buổi bù', submit: 'Lưu buổi bù', done: 'Đã lưu buổi bù.', save: (classId, body, session) => updateExtra(classId, session.changeId, body) },
};

export function SessionFormDialog({ mode, classId, session, onSaved, onClose }) {
  const { title, submit: submitLabel, done, save } = MODES[mode];
  const { values, bind } = useForm({ date: session.date, startTime: session.startTime, endTime: session.endTime, note: session.note });
  const mutation = useApiMutation((body) => save(classId, body, session), {
    invalidate: SCHEDULE_QUERIES,
    toastError: false,
    successMessage: done,
    onSuccess: (_, { date }) => {
      onClose();
      onSaved(date);
    },
  });
  const errors = useFormErrors(mutation.error, FIELDS);

  const submit = () => {
    const isSame = mode === 'move' && session.status === 'scheduled' && ['date', 'startTime', 'endTime'].every((key) => values[key] === session[key]);
    const isValid = errors.check({ date: !isDay(values.date) ? 'Chọn ngày học.' : isSame && 'Chọn ngày hoặc giờ khác với lịch hiện tại.', ...checkTimes(values) });
    if (isValid) mutation.mutate({ ...values, note: values.note.trim() });
  };

  return (
    <Dialog title={title} onClose={onClose} busy={mutation.isPending}>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        {mode === 'move' && (
          <p>
            Buổi hiện tại: <strong>{formatFullDay(session.date)}</strong>, {formatTimes(session)}
          </p>
        )}
        <TextField label={mode === 'move' ? 'Ngày học mới' : 'Ngày học'} type="date" required error={errors.fields.date} {...bind('date')} />
        <FieldRow>
          <TextField label="Giờ bắt đầu" type="time" required error={errors.fields.startTime} {...bind('startTime')} />
          <TextField label="Giờ kết thúc" type="time" required error={errors.fields.endTime} {...bind('endTime')} />
        </FieldRow>
        <TextField label="Ghi chú" hint="Giáo viên và học sinh của lớp đều thấy." maxLength={200} error={errors.fields.note} {...bind('note')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {submitLabel}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

export function CancelSessionDialog({ classId, session, onClose }) {
  const { values, bind } = useForm({ note: '' });
  const mutation = useApiMutation(() => createChange(classId, { ...originalOf(session), isCancelled: true, note: values.note.trim() }), {
    invalidate: SCHEDULE_QUERIES,
    toastError: false,
    successMessage: 'Đã cho lớp nghỉ buổi này.',
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog title="Cho lớp nghỉ buổi này?" confirmLabel="Cho nghỉ" cancelLabel="Đóng" busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        <strong>{formatFullDay(session.date)}</strong>, {formatTimes(session)}
      </p>
      {session.status === 'moved' && <p>Buổi này đang được dời. Cho nghỉ thì lịch ghi Nghỉ ở ngày gốc {formatFullDay(session.originalDate)}.</p>}
      <TextField label="Lý do" hint="Giáo viên và học sinh của lớp đều thấy." maxLength={200} {...bind('note')} />
    </ConfirmDialog>
  );
}

export function RemoveChangeDialog({ classId, session, onClose }) {
  const isExtra = session.status === 'extra';
  const mutation = useApiMutation(() => deleteChange(classId, session.changeId), {
    invalidate: SCHEDULE_QUERIES,
    toastError: false,
    successMessage: isExtra ? 'Đã xóa buổi bù.' : 'Đã đưa buổi học về lịch cũ.',
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog
      title={isExtra ? 'Xóa buổi bù?' : 'Đưa buổi học về lịch cũ?'}
      confirmLabel={isExtra ? 'Xóa buổi bù' : 'Về lịch cũ'}
      danger={isExtra}
      busy={mutation.isPending}
      error={mutation.error}
      onConfirm={() => mutation.mutate()}
      onClose={onClose}
    >
      <p>
        {!isExtra && 'Lịch cũ: '}
        <strong>{formatFullDay(isExtra ? session.date : session.originalDate)}</strong>, {isExtra ? formatTimes(session) : session.originalStartTime}
      </p>
    </ConfirmDialog>
  );
}
