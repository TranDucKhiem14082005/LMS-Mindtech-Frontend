import { RotateCw } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { FileUpload, SLIDE_RULES } from '../../../components/file-upload.jsx';
import { Section } from '../../../components/section.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { createLessonFromSlides, replaceSlides, retrySlides } from '../api/lessons-api.js';
import styles from './slides-panel.module.css';

const HINT = 'Tệp .pptx, tối đa 50 MB, không đặt mật khẩu';

export function CreateFromSlidesDialog({ courseId, onClose, onCreated }) {
  return (
    <Dialog title="Tạo bài từ PowerPoint" onClose={onClose}>
      <div className={styles.body}>
        <p>Mỗi slide thành một trang trong bài. Bài mới nằm cuối lộ trình và đang ẩn cho tới khi bạn cho hiện.</p>
        <Alert>Hiệu ứng, ảnh động, âm thanh, video và liên kết trong slide không được giữ lại. Video hãy tải lên riêng trong bài.</Alert>
        <FileUpload
          label="Chọn tệp PowerPoint"
          hint={HINT}
          rules={SLIDE_RULES}
          upload={(file, options) => createLessonFromSlides(courseId, file, options)}
          invalidate={['lessons', 'lesson-stats', 'classes', 'class', 'course', 'courses']}
          successMessage="Đã tạo bài học, đang chuyển slide."
          onUploaded={onCreated}
        />
      </div>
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
      <FileUpload
        label="Thay tệp khác"
        hint={HINT}
        rules={SLIDE_RULES}
        upload={(file, options) => replaceSlides(lesson.id, file, options)}
        invalidate={['lesson', 'lessons']}
        successMessage="Đã thay tệp, đang chuyển slide."
      />
    </div>
  );
}

export function SlidesPanel({ lesson }) {
  const { status, count, sourceName } = lesson.slides;
  return (
    <Section title="Slide bài giảng" description={`Tạo từ tệp ${sourceName}. Hiển thị ở đầu bài học.`}>
      <div aria-live="polite">
        {status === 'processing' && <Alert>Đang chuyển slide, thường mất 1 đến 3 phút. Bạn có thể soạn phần khác hoặc rời trang.</Alert>}
        {status === 'ready' && <Alert tone="success">Đã sẵn sàng {count} slide. Bấm Xem trước để kiểm tra, rồi bật &quot;Đang sử dụng&quot; để cho hiện bài.</Alert>}
      </div>
      {status === 'failed' && <FailedSlides lesson={lesson} />}
    </Section>
  );
}
