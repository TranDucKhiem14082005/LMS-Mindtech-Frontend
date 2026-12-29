import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeOff, Plus, TriangleAlert } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { createLesson, orderLessons } from '../api/lessons-api.js';
import { useLessons } from '../hooks/use-lessons.js';
import { needsCompletionWarning } from '../lesson-status.js';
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

function LessonList({ courseId, lessons }) {
  const { listRef, move, announcement } = useReorder({
    items: lessons,
    queryKey: ['lessons', courseId],
    save: (ids) => orderLessons(courseId, ids),
    nameOf: ({ title }) => title,
  });
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <ol ref={listRef} className={styles.list}>
        {lessons.map((lesson, index) => (
          <li key={lesson.id} className={styles.row}>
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
            </div>
          </li>
        ))}
      </ol>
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
