import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { CheckboxField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { rich, t } from '../../../i18n/i18n.js';
import { classTitle } from '../../../utils/labels.js';
import { useClasses } from '../../classes/hooks/use-classes.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { openLessons } from '../api/lessons-api.js';
import styles from './open-lessons-dialog.module.css';

function doneMessage({ openedCount }, lessons, classes) {
  if (openedCount === 0) return t('Các bài này đã mở sẵn, không có gì thay đổi.');
  const what = lessons.length === 1 ? t('bài "{name}"', { name: lessons[0].title }) : t('{count} bài', { count: lessons.length });
  return t('Đã mở {what} cho {target}.', { what, target: classes.length === 1 ? classTitle(classes[0].name) : t('{count} lớp', { count: classes.length }) });
}

function ClassChoices({ classes, unchecked, onToggle }) {
  if (classes.length === 0) return <Alert tone="warning">{t('Khóa chưa có lớp nào đang học. Hãy chuyển lớp sang Đang học trước khi mở bài.')}</Alert>;
  return (
    <fieldset className={styles.choices}>
      <legend>{t('Mở cho các lớp đang học')}</legend>
      {classes.map(({ id, name, studentCount }) => (
        <CheckboxField key={id} label={t('{name} - {studentCount} học sinh', { name, studentCount })} checked={!unchecked.includes(id)} onChange={() => onToggle(id)} />
      ))}
    </fieldset>
  );
}

// Có courseClass: mở cho đúng lớp đó. Không có: Admin chọn trong các lớp đang học của khóa.
export function OpenLessonsDialog({ courseId, lessons, courseClass, onOpened, onClose }) {
  const [unchecked, setUnchecked] = useState([]);
  const query = useClasses(courseClass ? undefined : courseId);
  const active = (query.data ?? []).filter(({ status }) => status === 'active');
  const classes = courseClass ? [courseClass] : active.filter(({ id }) => !unchecked.includes(id));
  const mutation = useApiMutation(() => openLessons(courseId, { lessonIds: lessons.map(({ id }) => id), classIds: classes.map(({ id }) => id) }), {
    invalidate: [...CLASS_QUERIES, 'lesson-history'],
    toastError: false,
    successMessage: (result) => doneMessage(result, lessons, classes),
    onSuccess: () => {
      onOpened?.();
      onClose();
    },
  });
  const toggle = (id) => setUnchecked((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));

  return (
    <Dialog title={lessons.length === 1 ? t('Mở bài học?') : t('Mở {count} bài học?', { count: lessons.length })} onClose={onClose} busy={mutation.isPending}>
      <Form onSubmit={() => mutation.mutate()}>
        <ul className={styles.lessons}>
          {lessons.map(({ id, position, title }) => (
            <li key={id}>
              {t('Bài {position}.', { position })} <strong>{title}</strong>
            </li>
          ))}
        </ul>
        {courseClass ? (
          <p>
            {rich('{students} của {name} sẽ vào học được ngay. Các lớp khác không thay đổi.', {
              students: courseClass.studentCount === undefined ? t('Mọi học sinh') : t('{count} học sinh', { count: courseClass.studentCount }),
              name: <strong>{classTitle(courseClass.name)}</strong>,
            })}
          </p>
        ) : (
          <QueryView query={query}>{() => <ClassChoices classes={active} unchecked={unchecked} onToggle={toggle} />}</QueryView>
        )}
        <p className={styles.note}>{t('Học sinh vào lớp sau này cũng học được. Lớp nào đã mở bài thì giữ nguyên.')}</p>
        <Alert tone="error">{mutation.error?.message}</Alert>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending} disabled={classes.length === 0}>
            {!courseClass && classes.length > 0 ? t('Mở cho {count} lớp', { count: classes.length }) : t('Mở bài')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
