import { Pencil } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { ButtonLink } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { Section } from '../../../components/section.jsx';
import { QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { SubmissionOutline } from '../../submissions/components/submission-outline.jsx';
import { useLesson } from '../hooks/use-lessons.js';
import { LessonBody } from './lesson-body.jsx';

export function LessonPreviewDialog({ lesson, isEditing = false, onClose }) {
  const query = useLesson(lesson.id);
  return (
    <Dialog title={lesson.title} onClose={onClose} wide>
      {isEditing && <Alert>{t('Đây là bản đã lưu. Thay đổi chưa lưu không hiện ở đây.')}</Alert>}
      <QueryView query={query}>
        {(detail) => (
          <>
            <LessonBody lesson={detail} plain />
            {detail.hasSubmission && (
              <Section title={t('Nộp sản phẩm')}>
                <SubmissionOutline lesson={detail} />
              </Section>
            )}
          </>
        )}
      </QueryView>
      {!isEditing && (
        <DialogActions>
          <ButtonLink variant="primary" icon={Pencil} to={`/admin/lessons/${lesson.id}`}>
            {t('Sửa bài học')}
          </ButtonLink>
        </DialogActions>
      )}
    </Dialog>
  );
}
