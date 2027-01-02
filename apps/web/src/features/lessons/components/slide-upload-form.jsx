import { useId, useRef, useState } from 'react';
import { FileText, ImageIcon, ImagePlus, Images, Presentation, Upload, X } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { DialogActions } from '../../../components/dialog.jsx';
import { FieldError, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { ProgressBar } from '../../../components/progress-bar.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatSize } from '../../../utils/format.js';
import { useThumbnails } from '../hooks/use-thumbnails.js';
import { ACCEPT, addFiles, IMAGE_ACCEPT, MAX_IMAGES, titleOf } from '../slide-sources.js';
import styles from './slide-upload-form.module.css';

const TYPES = [
  { icon: Presentation, name: 'PowerPoint', detail: t('Tệp .pptx, tối đa 100 MB') },
  { icon: FileText, name: 'PDF', detail: t('Mỗi trang một slide, tối đa 50 MB') },
  { icon: Images, name: t('Ảnh'), detail: t('Ảnh jpg, png, webp, tối đa {MAX_IMAGES} ảnh', { MAX_IMAGES }) },
];
const nameOf = ({ file }) => file.name;
const describeCount = (count) => (count === 1 ? t('1 ảnh, thành 1 slide') : t('{count} ảnh, mỗi ảnh một slide', { count }));

function FileButton({ label, icon: Icon, variant, accept, disabled, onPick, inputRef }) {
  return (
    <>
      <Button icon={Icon} variant={variant} disabled={disabled} onClick={() => inputRef.current.click()} data-autofocus>
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        aria-label={label}
        accept={accept}
        onChange={(event) => {
          const files = [...event.target.files];
          event.target.value = '';
          if (files.length) onPick(files);
        }}
      />
    </>
  );
}

function DocumentCard({ item, disabled, onRemove }) {
  const Icon = item.kind === 'pdf' ? FileText : Presentation;
  return (
    <div className={styles.document}>
      <span className={styles.icon}>
        <Icon size={28} aria-hidden="true" />
      </span>
      <span className={styles.main}>
        <span className={styles.name}>{item.file.name}</span>
        <span className={styles.detail}>{formatSize(item.file.size)}</span>
      </span>
      <IconButton icon={X} label={t('Bỏ tệp {name}', { name: item.file.name })} disabled={disabled} onClick={onRemove} />
    </div>
  );
}

function ImageList({ items, thumbnails, disabled, onChange }) {
  const [announcement, setAnnouncement] = useState('');
  const moveTo = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
    setAnnouncement(t('Đã chuyển "{from}" tới vị trí {to}', { from: nameOf(items[from]), to: to + 1 }));
  };
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <SortableList items={items} nameOf={nameOf} onMove={moveTo} className={styles.list} rowClassName={styles.row} disabled={disabled}>
        {(item, index, handle) => (
          <>
            {handle}
            <span className={styles.thumb}>
              {thumbnails[item.id] ? <img src={thumbnails[item.id]} alt="" /> : <ImageIcon size={22} aria-hidden="true" />}
              <span className={styles.number}>{index + 1}</span>
            </span>
            <span className={styles.main}>
              <span className={styles.name}>{item.file.name}</span>
              <span className={cx(styles.detail, thumbnails[item.id] === null && styles.broken)}>
                {thumbnails[item.id] === null ? t('Không đọc được ảnh này') : formatSize(item.file.size)}
              </span>
            </span>
            <span className={styles.side}>
              <ReorderButtons id={item.id} name={item.file.name} index={index} count={items.length} onMove={(from, delta) => !disabled && moveTo(from, from + delta)} />
              <IconButton icon={X} label={t('Bỏ ảnh {name}', { name: item.file.name })} disabled={disabled} onClick={() => onChange(items.filter(({ id }) => id !== item.id))} />
            </span>
          </>
        )}
      </SortableList>
    </>
  );
}

// nameField: nhãn và gợi ý của ô đặt tên; bỏ trống thì không hỏi tên.
export function SlideUploadForm({ upload, invalidate, successMessage, submitLabel, nameField, onBusyChange, onDone, onCancel }) {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [isNameEdited, setIsNameEdited] = useState(false);
  const [pickError, setPickError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isOver, setIsOver] = useState(false);
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const errorId = useId();
  const thumbnails = useThumbnails(items);

  const mutation = useApiMutation(
    async (files) => {
      abortRef.current = new AbortController();
      setProgress(0);
      onBusyChange?.(true);
      try {
        return await upload(files, { ...(nameField && { name: name.trim() }), onProgress: setProgress, signal: abortRef.current.signal });
      } finally {
        onBusyChange?.(false);
      }
    },
    { invalidate, successMessage, toastError: false, onSuccess: onDone },
  );
  const isBusy = mutation.isPending;
  const errors = useFormErrors(mutation.error?.name === 'AbortError' ? null : mutation.error, ['name', 'title']);
  const nameError = errors.fields.name ?? errors.fields.title;

  const kind = items[0]?.kind;
  const change = (next) => {
    setItems(next);
    setPickError(null);
    mutation.reset();
  };
  const pick = (files) => {
    if (isBusy) return;
    const { items: next, error } = addFiles(items, files);
    if (error) {
      setPickError(error);
      return;
    }
    change(next);
    if (!isNameEdited) setName(next[0].kind === 'images' ? '' : titleOf(next[0].file));
  };
  const submit = () => {
    const isValid = errors.check({ name: nameField && !name.trim() && t('Nhập {label}.', { label: nameField.label.toLowerCase() }) });
    if (isValid && items.length) mutation.mutate(items.map(({ file }) => file));
  };
  const dropZone = {
    onDragOver: (event) => {
      if (!event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      setIsOver(true);
    },
    onDragLeave: (event) => !event.currentTarget.contains(event.relatedTarget) && setIsOver(false),
    onDrop: (event) => {
      event.preventDefault();
      setIsOver(false);
      if (event.dataTransfer.files.length) pick([...event.dataTransfer.files]);
    },
  };

  return (
    <Form errors={errors.fields} onSubmit={submit}>
      <Alert tone="error">{errors.form}</Alert>
      <div className={cx(styles.zone, !kind && styles.empty, isOver && styles.over)} {...dropZone}>
        {!kind && (
          <>
            <ul className={styles.types}>
              {TYPES.map(({ icon: Icon, name, detail }) => (
                <li key={name}>
                  <span className={styles.icon}>
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <span className={styles.name}>{name}</span>
                  <span className={styles.detail}>{detail}</span>
                </li>
              ))}
            </ul>
            <p className={styles.drop}>{t('Kéo tệp thả vào đây hoặc')}</p>
            <FileButton label={t('Chọn tệp')} icon={Upload} variant="primary" accept={ACCEPT} onPick={pick} inputRef={inputRef} />
          </>
        )}
        {kind && kind !== 'images' && <DocumentCard item={items[0]} disabled={isBusy} onRemove={() => change([])} />}
        {kind === 'images' && (
          <>
            <div className={styles.head}>
              <p>
                <strong>{describeCount(items.length)}</strong>
                <span className={styles.detail}> {t('Kéo thả hoặc bấm mũi tên để đổi thứ tự.')}</span>
              </p>
              <FileButton label={t('Thêm ảnh')} icon={ImagePlus} accept={IMAGE_ACCEPT} disabled={isBusy} onPick={pick} inputRef={inputRef} />
            </div>
            <ImageList items={items} thumbnails={thumbnails} disabled={isBusy} onChange={change} />
          </>
        )}
        <div role="alert">
          <FieldError id={errorId}>{pickError}</FieldError>
        </div>
      </div>
      {kind === 'pptx' && <Alert>{t('Hiệu ứng, ảnh động, âm thanh, video và liên kết trong slide không được giữ lại. Video hãy tải lên riêng trong bài.')}</Alert>}
      {kind && nameField && (
        <TextField
          label={nameField.label}
          hint={nameField.hint}
          required
          maxLength={200}
          disabled={isBusy}
          error={nameError}
          name="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setIsNameEdited(true);
          }}
        />
      )}
      {isBusy && <ProgressBar label={t('Đang tải tệp lên')} value={progress} max={100} text={progress < 100 ? t('Đang tải lên {progress}%', { progress }) : t('Đang lưu tệp...')} />}
      {(kind || onCancel) && (
        <DialogActions>
          {isBusy ? <Button onClick={() => abortRef.current?.abort()}>{t('Dừng tải lên')}</Button> : onCancel && <Button onClick={onCancel}>{t('Hủy')}</Button>}
          {kind && (
            <Button type="submit" variant="primary" loading={isBusy}>
              {submitLabel}
            </Button>
          )}
        </DialogActions>
      )}
    </Form>
  );
}
