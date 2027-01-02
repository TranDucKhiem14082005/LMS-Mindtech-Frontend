import { useState } from 'react';
import { Dialog } from '../../../components/dialog.jsx';
import { createLessonFromFiles } from '../api/lessons-api.js';
import { SlideUploadForm } from './slide-upload-form.jsx';

export function CreateFromFilesDialog({ courseId, onClose, onCreated }) {
  const [isBusy, setIsBusy] = useState(false);
  return (
    <Dialog title="Tạo bài từ tệp có sẵn" onClose={onClose} busy={isBusy} wide>
      <SlideUploadForm
        nameField={{ label: 'Tên bài học', hint: 'Bài mới nằm cuối lộ trình và đang ẩn cho tới khi bạn cho hiện. Tạo xong, bạn thêm tệp khác ngay trong bài.' }}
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
