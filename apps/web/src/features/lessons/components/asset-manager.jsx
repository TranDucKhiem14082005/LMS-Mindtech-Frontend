import { useState } from 'react';
import { Eye, FileText, Image, Link2, Pencil, Trash2, Video } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { ASSET_RULES, FileUpload } from '../../../components/file-upload.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatSize } from '../../../utils/format.js';
import { isHttpsUrl } from '../../../utils/video-embed.js';
import { addVideoLink, assetUrl, deleteAsset, orderAssets, updateAsset, uploadAsset } from '../api/lessons-api.js';
import { AssetView } from './asset-view.jsx';
import styles from './lesson-rows.module.css';

const TYPES = {
  image: { icon: Image, label: t('Hình ảnh') },
  video: { icon: Video, label: t('Video') },
  document: { icon: FileText, label: t('Tài liệu') },
  video_link: { icon: Link2, label: t('Link video') },
};

const nameOf = ({ name }) => name;

function AssetDialog({ lessonId, asset, onClose }) {
  const isLink = !asset || asset.type === 'video_link';
  const { values, bind } = useForm({ name: asset?.name ?? '', externalUrl: asset?.externalUrl ?? '' });
  const mutation = useApiMutation((body) => (asset ? updateAsset(asset.id, body) : addVideoLink(lessonId, body)), {
    invalidate: ['lesson'],
    toastError: false,
    successMessage: asset ? t('Đã lưu thay đổi.') : t('Đã thêm link video.'),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['name', 'externalUrl']);
  const submit = () => {
    const body = { name: values.name.trim() };
    if (isLink) body.externalUrl = values.externalUrl.trim();
    const isValid = errors.check({
      name: !body.name && (isLink ? t('Nhập tên video.') : t('Nhập tên tệp.')),
      externalUrl: isLink && !isHttpsUrl(body.externalUrl) && t('Nhập link bắt đầu bằng https://'),
    });
    if (isValid) mutation.mutate(body);
  };
  return (
    <Dialog title={!asset ? t('Thêm link video') : isLink ? t('Sửa link video') : t('Sửa tên tệp')} onClose={onClose} busy={mutation.isPending}>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label={isLink ? t('Tên video') : t('Tên tệp')} required maxLength={200} error={errors.fields.name} {...bind('name')} />
        {isLink && (
          <TextField label={t('Link video')} type="url" required hint={t('YouTube và Vimeo phát ngay trong bài, link khác mở ở trang mới')} placeholder={t('https://')} error={errors.fields.externalUrl} {...bind('externalUrl')} />
        )}
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {asset ? t('Lưu') : t('Thêm link')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

function DeleteAssetDialog({ asset, onClose }) {
  const noun = asset.type === 'video_link' ? t('link video') : t('tệp');
  return (
    <DeleteDialog title={t('Xóa {noun}?', { noun })} name={asset.name} confirmLabel={t('Xóa {noun}', { noun })} remove={() => deleteAsset(asset.id)} invalidate={['lesson']} successMessage={t('Đã xóa {noun}.', { noun })} onClose={onClose}>
      <p>{t('Mục này bị xóa khỏi bài học và không khôi phục được.')}</p>
    </DeleteDialog>
  );
}

function AssetList({ lesson }) {
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: lesson.assets,
    queryKey: ['lesson', lesson.id],
    save: (ids) => orderAssets(lesson.id, ids),
    nameOf,
    merge: (current, assets) => ({ ...current, assets }),
  });
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {lesson.assets.length > 0 && (
        <SortableList items={lesson.assets} nameOf={nameOf} onMove={(from, to) => moveTo(from, to)} listRef={listRef} className={styles.list} rowClassName={styles.row} disabled={isSaving}>
          {(asset, index, handle) => {
            const { icon: Icon, label } = TYPES[asset.type];
            return (
              <>
                {handle}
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
                <div className={cx(styles.side, styles.flush)}>
                  <ReorderButtons id={asset.id} name={asset.name} index={index} count={lesson.assets.length} onMove={move} />
                  <ActionMenu
                    label={t('Thao tác: {name}', { name: asset.name })}
                    items={[
                      { label: t('Xem trước'), icon: Eye, onSelect: () => setViewing(asset) },
                      { label: asset.type === 'video_link' ? t('Sửa link') : t('Sửa tên'), icon: Pencil, onSelect: () => setEditing(asset) },
                      { label: t('Xóa'), icon: Trash2, danger: true, onSelect: () => setDeleting(asset) },
                    ]}
                  />
                </div>
              </>
            );
          }}
        </SortableList>
      )}
      {viewing && (
        <Dialog title={t('Xem trước')} onClose={() => setViewing(null)} wide>
          <AssetView asset={viewing} />
        </Dialog>
      )}
      {editing && <AssetDialog asset={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteAssetDialog asset={deleting} onClose={() => setDeleting(null)} />}
    </>
  );
}

export function AssetManager({ lesson }) {
  const [isAddingLink, setIsAddingLink] = useState(false);
  return (
    <Section
      title={t('Video và tệp khác')}
      description={t('Video, ảnh minh họa và tệp để tải về (Word, Excel, zip). Hiển thị dưới phần nội dung bài học.')}
      actions={
        <Button icon={Link2} onClick={() => setIsAddingLink(true)}>
          {t('Thêm link video')}
        </Button>
      }
    >
      <div className={formStyles.form}>
        <AssetList lesson={lesson} />
        <FileUpload
          label={t('Tải tệp lên')}
          hint={t('Ảnh jpg, png, webp, gif (5 MB); video mp4, webm (500 MB); tài liệu pdf, docx, pptx, xlsx, zip (50 MB)')}
          rules={ASSET_RULES}
          upload={(file, options) => uploadAsset(lesson.id, file, options)}
          invalidate={['lesson']}
          successMessage={t('Đã tải tệp lên.')}
        />
      </div>
      {isAddingLink && <AssetDialog lessonId={lesson.id} onClose={() => setIsAddingLink(false)} />}
    </Section>
  );
}
