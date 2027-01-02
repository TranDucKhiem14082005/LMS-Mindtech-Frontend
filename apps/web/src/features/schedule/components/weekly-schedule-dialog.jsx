import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { SelectField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { saveSchedule } from '../api/schedule-api.js';
import { WEEKDAYS } from '../calendar-dates.js';
import { SCHEDULE_QUERIES } from '../hooks/use-schedule.js';
import { checkTimes } from './session-dialogs.jsx';
import styles from './weekly-schedule-dialog.module.css';

const MAX_SLOTS = 14;
const WEEKDAY_OPTIONS = WEEKDAYS.map((name, index) => [index + 1, name]);
const NEW_SLOT = { weekday: 6, startTime: '08:30', endTime: '10:00' };
const KEYS = ['weekday', 'startTime', 'endTime'];
const overlaps = (a, b) => a.weekday === b.weekday && a.startTime < b.endTime && b.startTime < a.endTime;

function checkSlots(rows) {
  return Object.fromEntries(
    rows.flatMap((row, index) => {
      const errors = checkTimes(row);
      if (!errors.startTime && !errors.endTime && rows.slice(0, index).some((other) => overlaps(row, other))) errors.startTime = t('Trùng với giờ khác trong cùng ngày.');
      return Object.entries(errors).map(([key, message]) => [`slots.${index}.${key}`, message]);
    }),
  );
}

export function WeeklyScheduleDialog({ classId, slots, onClose }) {
  const [rows, setRows] = useState(() => (slots.length > 0 ? slots : [NEW_SLOT]).map((slot, key) => ({ ...slot, key })));
  const mutation = useApiMutation((body) => saveSchedule(classId, body), {
    invalidate: SCHEDULE_QUERIES,
    toastError: false,
    successMessage: t('Đã lưu giờ học mỗi tuần.'),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, rows.flatMap((_, index) => KEYS.map((key) => `slots.${index}.${key}`)));

  const reset = () => {
    errors.check({});
    mutation.reset();
  };
  const update = (key, change) => setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));
  const add = () => {
    reset();
    setRows((current) => {
      const last = current.at(-1) ?? { ...NEW_SLOT, weekday: 5 };
      return [...current, { ...last, weekday: (last.weekday % 7) + 1, key: Math.max(-1, ...current.map(({ key }) => key)) + 1 }];
    });
  };
  const remove = (key) => {
    reset();
    setRows((current) => current.filter((row) => row.key !== key));
  };
  const submit = () => {
    if (errors.check(checkSlots(rows))) mutation.mutate(rows.map(({ weekday, startTime, endTime }) => ({ weekday, startTime, endTime })));
  };

  return (
    <Dialog title={t('Giờ học mỗi tuần')} onClose={onClose} busy={mutation.isPending} wide>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        {slots.length > 0 && (
          <Alert>{t('Giờ mới tính từ hôm nay, các buổi đã qua giữ nguyên. Bỏ một giờ học thì buổi đã dời hoặc cho nghỉ sắp tới của giờ đó cũng bị bỏ.')}</Alert>
        )}
        {rows.length === 0 && <p>{t('Lớp không có giờ học cố định. Bấm Thêm giờ học để đặt lại.')}</p>}
        {rows.map(({ key, ...slot }, index) => {
          const field = (name) => ({
            error: errors.fields[`slots.${index}.${name}`],
            value: slot[name],
            onChange: ({ target }) => update(key, { [name]: name === 'weekday' ? Number(target.value) : target.value }),
          });
          return (
            <div key={key} role="group" aria-label={t('Giờ học {index}', { index: index + 1 })} className={styles.row}>
              <SelectField label={t('Ngày')} options={WEEKDAY_OPTIONS} {...field('weekday')} />
              <TextField label={t('Bắt đầu')} type="time" {...field('startTime')} />
              <TextField label={t('Kết thúc')} type="time" {...field('endTime')} />
              <IconButton icon={Trash2} label={t('Bỏ giờ học {index}', { index: index + 1 })} className={styles.remove} onClick={() => remove(key)} />
            </div>
          );
        })}
        <div>
          <Button icon={Plus} onClick={add} disabled={rows.length >= MAX_SLOTS}>
            {t('Thêm giờ học')}
          </Button>
        </div>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {t('Lưu giờ học')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
