import { useState } from 'react';
import { FileText, Image, Link2, Trash2, Video } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { ConfirmDialog, Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { ASSET_RULES, FileUpload } from '../../../components/file-upload.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { Section } from '../../../components/section.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { formatSize } from '../../../utils/format.js';
import { isHttpsUrl } from '../../../utils/video-embed.js';
import { addVideoLink, assetUrl, deleteAsset, uploadAsset } from '../api/lessons-api.js';
import styles from './lesson-rows.module.css';

const TYPES = {
  image: { icon: Image, label: 'Hình ảnh' },
  video: { icon: Video, label: 'Video' },
  document: { icon: FileText, label: 'Tài liệu' },
  video_link: { icon: Link2, label: 'Link video' },
};

function VideoLinkDialog({ lessonId, onClose }) {
  const { values, bind } = useForm({ name: '', externalUrl: '' });
  const mutation = useApiMutation((body) => addVideoLink(lessonId, body), {
    invalidate: ['lesson'],
    toastError: false,
    successMessage: 'Đã thêm link video.',
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['name', 'externalUrl']);
  const submit = () => {
    const body = { name: values.name.trim(), externalUrl: values.externalUrl.trim() };
    const isValid = errors.check({
      name: !body.name && 'Nhập tên video.',
      externalUrl: !isHttpsUrl(body.externalUrl) && 'Nhập link bắt đầu bằng https://',
    });
    if (isValid) mutation.mutate(body);
  };
  return (
    <Dialog title="Thêm link video" onClose={onClose} busy={mutation.isPending}>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label="Tên video" required maxLength={200} error={errors.fields.name} {...bind('name')} />
        <TextField label="Link video" type="url" required hint="YouTube và Vimeo phát ngay trong bài, link khác mở ở trang mới" placeholder="https://" error={errors.fields.externalUrl} {...bind('externalUrl')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Thêm link
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

function DeleteAssetDialog({ asset, onClose }) {
  const mutation = useApiMutation(() => deleteAsset(asset.id), { invalidate: ['lesson'], toastError: false, successMessage: 'Đã xóa tệp.', onSuccess: onClose });
  return (
    <ConfirmDialog title="Xóa tệp?" confirmLabel="Xóa tệp" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        <strong>{asset.name}</strong> sẽ bị xóa khỏi bài học và không khôi phục được.
      </p>
    </ConfirmDialog>
  );
}

export function AssetManager({ lesson }) {
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [deleting, setDeleting] = useState(null);
  return (
    <Section
      title="Tệp và video"
      description="Hiển thị dưới phần nội dung bài học."
      actions={
        <Button icon={Link2} onClick={() => setIsAddingLink(true)}>
          Thêm link video
        </Button>
      }
    >
      <div className={formStyles.form}>
        {lesson.assets.length > 0 && (
          <ul className={styles.list}>
            {lesson.assets.map((asset) => {
              const { icon: Icon, label } = TYPES[asset.type];
              return (
                <li key={asset.id} className={styles.row}>
                  <span className={styles.position}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className={styles.main}>
                    <a href={asset.type === 'video_link' ? asset.externalUrl : assetUrl(asset.id)} target="_blank" rel="noopener noreferrer" className={styles.title}>
                      {asset.name}
                    </a>
                    <p className={styles.detail}>
                      {label} {formatSize(asset.size)}
                    </p>
                  </div>
                  <IconButton icon={Trash2} label={`Xóa ${asset.name}`} onClick={() => setDeleting(asset)} />
                </li>
              );
            })}
          </ul>
        )}
        <FileUpload
          label="Tải tệp lên"
          hint="Ảnh jpg, png, webp, gif (5 MB); video mp4, webm (500 MB); tài liệu pdf, docx, pptx, xlsx, zip (50 MB)"
          rules={ASSET_RULES}
          upload={(file, options) => uploadAsset(lesson.id, file, options)}
          invalidate={['lesson']}
          successMessage="Đã tải tệp lên."
        />
      </div>
      {isAddingLink && <VideoLinkDialog lessonId={lesson.id} onClose={() => setIsAddingLink(false)} />}
      {deleting && <DeleteAssetDialog asset={deleting} onClose={() => setDeleting(null)} />}
    </Section>
  );
}
