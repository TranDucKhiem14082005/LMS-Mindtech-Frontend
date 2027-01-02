import { useId, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useApiMutation } from '../hooks/use-api-mutation.js';
import { cx } from '../utils/class-names.js';
import { FieldError } from './fields.jsx';
import { ProgressBar } from './progress-bar.jsx';
import buttonStyles from './button.module.css';
import styles from './file-upload.module.css';

const MB = 1024 * 1024;
export const IMAGE_RULES = [{ extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'], maxMb: 5 }];
export const SLIDE_RULES = [{ extensions: ['pptx'], maxMb: 50 }];
export const ASSET_RULES = [
  ...IMAGE_RULES,
  { extensions: ['mp4', 'webm'], maxMb: 500 },
  { extensions: ['pdf', 'docx', 'pptx', 'xlsx', 'zip'], maxMb: 50 },
];

export function checkFile(file, rules) {
  const extension = file.name.split('.').pop().toLowerCase();
  const rule = rules.find(({ extensions }) => extensions.includes(extension));
  if (!rule) return `Không hỗ trợ loại tệp này. Chọn: ${rules.flatMap(({ extensions }) => extensions).join(', ')}.`;
  if (file.size > rule.maxMb * MB) return `Tệp quá lớn. Tối đa ${rule.maxMb} MB.`;
  return null;
}

export function FileUpload({ label, hint, rules, upload, invalidate, successMessage, onUploaded }) {
  const id = useId();
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState(null);
  const [isOver, setIsOver] = useState(false);
  const mutation = useApiMutation((file) => upload(file, { onProgress: setProgress }), {
    invalidate,
    successMessage,
    toastError: false,
    onSuccess: onUploaded,
  });

  const start = (file) => {
    if (!file || mutation.isPending) return;
    const problem = checkFile(file, rules);
    setLocalError(problem);
    mutation.reset();
    if (problem) return;
    setProgress(0);
    mutation.mutate(file);
  };
  const handleChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    start(file);
  };
  const handleDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    if (event.dataTransfer.files.length > 1) {
      setLocalError('Mỗi lần chỉ thả một tệp.');
      return;
    }
    start(event.dataTransfer.files[0]);
  };

  const error = localError ?? mutation.error?.details?.[0]?.message ?? mutation.error?.message;

  return (
    <div
      className={cx(styles.upload, isOver && styles.over)}
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false);
      }}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        className={cx('sr-only', styles.input)}
        accept={rules.flatMap(({ extensions }) => extensions.map((extension) => `.${extension}`)).join(',')}
        disabled={mutation.isPending}
        aria-describedby={`${id}-hint ${id}-error`}
        onChange={handleChange}
      />
      <label htmlFor={id} className={cx(buttonStyles.button, buttonStyles.secondary, styles.label)}>
        <Upload size={20} aria-hidden="true" />
        {label}
      </label>
      <p className={styles.drop}>hoặc kéo tệp thả vào đây</p>
      <p id={`${id}-hint`} className={styles.hint}>
        {hint}
      </p>
      {mutation.isPending && (
        <ProgressBar label="Đang tải tệp lên" value={progress} max={100} text={progress < 100 ? `Đang tải ${progress}%` : 'Đang xử lý...'} />
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}
