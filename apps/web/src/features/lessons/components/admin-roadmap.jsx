import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CircleAlert, Eye, EyeOff, History, LoaderCircle, LockOpen, Pencil, Plus, Presentation, Trash2, TriangleAlert } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Alert } from '../../../components/alert.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { createLesson, orderLessons } from '../api/lessons-api.js';
import { lessonsKey, useLessons } from '../hooks/use-lessons.js';
import { needsCompletionWarning } from '../lesson-status.js';
import { DeleteLessonDialog } from './delete-lesson-dialog.jsx';
import { LessonHistoryDialog } from './lesson-history-dialog.jsx';
import { LessonPreviewDialog } from './lesson-preview-dialog.jsx';
import { OpenCountBadge } from './lesson-status-badge.jsx';
import { OpenLessonsDialog } from './open-lessons-dialog.jsx';
import { CreateFromFilesDialog } from './create-from-files-dialog.jsx';
import styles from './lesson-rows.module.css';

export function CreateLessonDialog({ courseId, onClose }) {
  const navigate = useNavigate();
  const { values, bind } = useForm({ title: '' });
  const mutation = useApiMutation((title) => createLesson(courseId, { title }), {
    invalidate: ['lessons', 'lesson-stats', 'classes', 'class', 'course', 'courses'],
    toastError: false,
    successMessage: t('Đã thêm bài học.'),
    onSuccess: (lesson) => navigate(`/admin/lessons/${lesson.id}`),
  });
  const errors = useFormErrors(mutation.error, ['title']);
  return (
    <Dialog title={t('Thêm bài học')} onClose={onClose} busy={mutation.isPending}>
      <Form errors={errors.fields} onSubmit={() => errors.check({ title: !values.title.trim() && t('Nhập tên bài học.') }) && mutation.mutate(values.title.trim())}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label={t('Tên bài học')} hint={t('Bài mới nằm cuối lộ trình. Bước sau là soạn nội dung.')} required maxLength={200} error={errors.fields.title} {...bind('title')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {t('Thêm bài học')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

const titleOf = ({ title }) => title;

function LessonList({ courseId, classCount, lessons }) {
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: lessons,
    queryKey: lessonsKey(courseId),
    save: (ids) => orderLessons(courseId, ids),
    nameOf: titleOf,
  });
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <SortableList items={lessons} nameOf={titleOf} onMove={(from, to) => moveTo(from, to)} listRef={listRef} className={styles.list} rowClassName={styles.row} disabled={isSaving}>
        {(lesson, index, handle) => (
          <>
            {handle}
            <span className={styles.position}>{lesson.position}</span>
            <div className={styles.body}>
              <div className={styles.main}>
                <Link to={`/admin/lessons/${lesson.id}`} className={styles.title}>
                  {lesson.title}
                </Link>
                {needsCompletionWarning(lesson) && (
                  <p className={styles.warning}>
                    <TriangleAlert size={16} aria-hidden="true" />
                    {t('Chưa có ôn tập hoặc nộp sản phẩm, học sinh không hoàn thành được')}
                  </p>
                )}
              </div>
              <div className={styles.tags}>
                {!lesson.isActive && (
                  <Badge tone="warm" icon={EyeOff}>
                    {t('Đang ẩn')}
                  </Badge>
                )}
                {lesson.slideStatus === 'processing' && <Badge icon={LoaderCircle}>{t('Đang chuyển tệp')}</Badge>}
                {lesson.slideStatus === 'failed' && (
                  <Badge tone="error" icon={CircleAlert}>
                    {t('Lỗi chuyển tệp')}
                  </Badge>
                )}
                <OpenCountBadge openCount={lesson.openClassCount} classCount={classCount} />
              </div>
            </div>
            <div className={cx(styles.side, styles.flush)}>
              <ReorderButtons id={lesson.id} name={lesson.title} index={index} count={lessons.length} onMove={move} />
              <ActionMenu
                label={t('Thao tác: {name}', { name: lesson.title })}
                items={[
                  { label: t('Soạn bài'), icon: Pencil, to: `/admin/lessons/${lesson.id}` },
                  lesson.isActive && classCount > 0 && { label: t('Mở cho các lớp'), icon: LockOpen, onSelect: () => setOpen({ dialog: 'open', target: lesson }) },
                  { label: t('Xem trước'), icon: Eye, onSelect: () => setOpen({ dialog: 'view', target: lesson }) },
                  { label: t('Lịch sử mở, khóa'), icon: History, onSelect: () => setOpen({ dialog: 'history', target: lesson }) },
                  { label: t('Xóa bài học'), icon: Trash2, danger: true, onSelect: () => setOpen({ dialog: 'delete', target: lesson }) },
                ]}
              />
            </div>
          </>
        )}
      </SortableList>
      {dialog === 'open' && <OpenLessonsDialog courseId={courseId} lessons={[target]} onClose={close} />}
      {dialog === 'history' && <LessonHistoryDialog lesson={target} onClose={close} />}
      {dialog === 'view' && <LessonPreviewDialog lesson={target} onClose={close} />}
      {dialog === 'delete' && <DeleteLessonDialog lesson={target} onClose={close} />}
    </>
  );
}

export function AdminRoadmap({ courseId, classCount = 0 }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const query = useLessons(courseId);
  const addButtons = (
    <div className={styles.add}>
      <Button icon={Presentation} onClick={() => setDialog('slides')}>
        {t('Tạo từ PowerPoint, PDF, ảnh')}
      </Button>
      <Button variant="primary" icon={Plus} onClick={() => setDialog('create')}>
        {t('Thêm bài học')}
      </Button>
    </div>
  );
  const isEmpty = query.data?.length === 0;
  return (
    <Section title={t('Lộ trình bài học')} description={t('Dùng chung cho mọi lớp của khóa. Admin và giáo viên của lớp mở từng bài cho học sinh.')} actions={!isEmpty && addButtons}>
      <QueryView query={query} isEmpty={(lessons) => lessons.length === 0} empty={
          <EmptyState title={t('Lộ trình chưa có bài học')} action={addButtons}>
            {t('Thêm lần lượt từng bài theo thứ tự học, hoặc tạo nhanh từ tài liệu có sẵn. Có thể kéo thả để đổi thứ tự sau.')}
          </EmptyState>
        }>
        {(lessons) => <LessonList courseId={courseId} classCount={classCount} lessons={lessons} />}
      </QueryView>
      {dialog === 'create' && <CreateLessonDialog courseId={courseId} onClose={close} />}
      {dialog === 'slides' && <CreateFromFilesDialog courseId={courseId} onClose={close} onCreated={(lesson) => navigate(`/admin/lessons/${lesson.id}`)} />}
    </Section>
  );
}
