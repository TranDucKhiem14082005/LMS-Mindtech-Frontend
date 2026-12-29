import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, History, Lock, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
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
import { createLesson, orderLessons } from '../api/lessons-api.js';
import { useLessons } from '../hooks/use-lessons.js';
import { needsCompletionWarning } from '../lesson-status.js';
import { CloseLessonDialog } from './close-lesson-dialog.jsx';
import { DeleteLessonDialog } from './delete-lesson-dialog.jsx';
import { LessonHistoryDialog } from './lesson-history-dialog.jsx';
import { LessonPreviewDialog } from './lesson-preview-dialog.jsx';
import { OpenBadge } from './lesson-status-badge.jsx';
import styles from './lesson-rows.module.css';

function CreateLessonDialog({ courseId, onClose }) {
  const navigate = useNavigate();
  const { values, bind } = useForm({ title: '' });
  const mutation = useApiMutation((title) => createLesson(courseId, { title }), {
    invalidate: ['lessons', 'course', 'courses'],
    toastError: false,
    successMessage: 'Đã thêm bài học.',
    onSuccess: (lesson) => navigate(`/admin/lessons/${lesson.id}`),
  });
  const errors = useFormErrors(mutation.error, ['title']);
  return (
    <Dialog title="Thêm bài học" onClose={onClose} busy={mutation.isPending}>
      <Form errors={errors.fields} onSubmit={() => errors.check({ title: !values.title.trim() && 'Nhập tên bài học.' }) && mutation.mutate(values.title.trim())}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label="Tên bài học" hint="Bài mới nằm cuối lộ trình. Bước sau là soạn nội dung." required maxLength={200} error={errors.fields.title} {...bind('title')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Thêm bài học
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

const titleOf = ({ title }) => title;

function LessonList({ courseId, lessons }) {
  const navigate = useNavigate();
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: lessons,
    queryKey: ['lessons', courseId],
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
            <div className={styles.main}>
              <Link to={`/admin/lessons/${lesson.id}`} className={styles.title}>
                {lesson.title}
              </Link>
              {needsCompletionWarning(lesson) && (
                <p className={styles.warning}>
                  <TriangleAlert size={16} aria-hidden="true" />
                  Chưa có câu hỏi ôn tập, học sinh không hoàn thành được
                </p>
              )}
            </div>
            <div className={styles.side}>
              {!lesson.isActive && (
                <Badge tone="warm" icon={EyeOff}>
                  Đang ẩn
                </Badge>
              )}
              <OpenBadge isOpen={lesson.isOpen} />
              <ReorderButtons id={lesson.id} name={lesson.title} index={index} count={lessons.length} onMove={move} />
              {lesson.isOpen && <IconButton icon={Lock} label={`Khóa bài: ${lesson.title}`} onClick={() => setOpen({ dialog: 'close', target: lesson })} />}
              <IconButton icon={History} label={`Lịch sử mở, khóa: ${lesson.title}`} onClick={() => setOpen({ dialog: 'history', target: lesson })} />
              <IconButton icon={Eye} label={`Xem: ${lesson.title}`} onClick={() => setOpen({ dialog: 'view', target: lesson })} />
              <IconButton icon={Pencil} label={`Sửa: ${lesson.title}`} onClick={() => navigate(`/admin/lessons/${lesson.id}`)} />
              <IconButton icon={Trash2} label={`Xóa: ${lesson.title}`} onClick={() => setOpen({ dialog: 'delete', target: lesson })} />
            </div>
          </>
        )}
      </SortableList>
      {dialog === 'close' && <CloseLessonDialog lesson={target} onClose={close} />}
      {dialog === 'history' && <LessonHistoryDialog lesson={target} onClose={close} />}
      {dialog === 'view' && <LessonPreviewDialog lesson={target} onClose={close} />}
      {dialog === 'delete' && <DeleteLessonDialog lesson={target} onClose={close} />}
    </>
  );
}

export function AdminRoadmap({ courseId }) {
  const [isCreating, setIsCreating] = useState(false);
  const query = useLessons(courseId);
  return (
    <Section
      title="Lộ trình bài học"
      actions={
        <Button variant="primary" icon={Plus} onClick={() => setIsCreating(true)}>
          Thêm bài học
        </Button>
      }
    >
      <QueryView query={query} isEmpty={(lessons) => lessons.length === 0} empty={<EmptyState title="Lộ trình chưa có bài học">Thêm bài đầu tiên để bắt đầu soạn nội dung.</EmptyState>}>
        {(lessons) => <LessonList courseId={courseId} lessons={lessons} />}
      </QueryView>
      {isCreating && <CreateLessonDialog courseId={courseId} onClose={() => setIsCreating(false)} />}
    </Section>
  );
}
