import { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { Section } from '../../../components/section.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { createLessonFromFiles, replaceSlides, retrySlides } from '../api/lessons-api.js';
import { SlideUploadForm } from './slide-upload-form.jsx';
import styles from './slides-panel.module.css';

const WAITING = {
  pptx: 'Đang chuyển slide, thường mất 1 đến 3 phút.',
  pdf: 'Đang chuyển từng trang PDF thành slide, thường chưa tới 1 phút.',
  images: 'Đang chuyển ảnh thành slide, thường chưa tới 1 phút.',
};

export function CreateFromFilesDialog({ courseId, onClose, onCreated }) {
  const [isBusy, setIsBusy] = useState(false);
  return (
    <Dialog title="Tạo bài từ tệp có sẵn" onClose={onClose} busy={isBusy} wide>
      <SlideUploadForm
        withTitle
        submitLabel="Tạo bài học"
        upload={(files, options) => createLessonFromFiles(courseId, files, options)}
        invalidate={['lessons', 'lesson-stats', 'classes', 'class', 'course', 'courses']}
        successMessage="Đã tạo bài học, đang chuyển thành slide."
        onBusyChange={setIsBusy}
        onDone={onCreated}
        onCancel={onClose}
      />
    </Dialog>
  );
}

function FailedSlides({ lesson }) {
  const retry = useApiMutation(() => retrySlides(lesson.id), { invalidate: ['lesson', 'lessons'], successMessage: 'Đang chuyển đổi lại.' });
  return (
    <div className={styles.body}>
      <Alert tone="error">
        <strong>Chưa chuyển được slide.</strong> {lesson.slides.errorMessage}
      </Alert>
      <div>
        <Button icon={RotateCw} loading={retry.isPending} onClick={() => retry.mutate()}>
          Thử lại
        </Button>
      </div>
      <h3 className={styles.heading}>Hoặc thay bằng tệp khác</h3>
      <SlideUploadForm
        submitLabel="Thay tệp"
        upload={(files, options) => replaceSlides(lesson.id, files, options)}
        invalidate={['lesson', 'lessons']}
        successMessage="Đã thay tệp, đang chuyển thành slide."
      />
    </div>
  );
}

export function SlidesPanel({ lesson }) {
  const { status, count, kind, sourceName } = lesson.slides;
  return (
    <Section title="Slide bài giảng" description={`Tạo từ ${sourceName}. Hiển thị ở đầu bài học.`}>
      <div aria-live="polite">
        {status === 'processing' && <Alert>{WAITING[kind]} Bạn có thể soạn phần khác hoặc rời trang.</Alert>}
        {status === 'ready' && <Alert tone="success">Đã sẵn sàng {count} slide. Bấm Xem trước để kiểm tra, rồi bật &quot;Đang sử dụng&quot; để cho hiện bài.</Alert>}
      </div>
      {status === 'failed' && <FailedSlides lesson={lesson} />}
    </Section>
  );
}
