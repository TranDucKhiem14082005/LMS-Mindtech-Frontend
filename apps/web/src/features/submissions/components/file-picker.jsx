import { useId, useState } from 'react';
import { Camera, FileText, Trash2, Upload } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { IconButton } from '../../../components/button.jsx';
import buttonStyles from '../../../components/button.module.css';
import { FieldError } from '../../../components/fields.jsx';
import { checkFile } from '../../../components/file-upload.jsx';
import { ProgressBar } from '../../../components/progress-bar.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatSize } from '../../../utils/format.js';
import { deleteSubmissionFile, submissionFileUrl, uploadSubmissionFile } from '../api/submissions-api.js';
import { FILE_RULES, MAX_FILES } from '../submission-rules.js';
import styles from './submissions.module.css';

const ACCEPT = FILE_RULES.flatMap(({ extensions }) => extensions.map((extension) => `.${extension}`)).join(',');

function PickButton({ icon: Icon, children, disabled, onPick, className, ...rest }) {
  const id = useId();
  return (
    <span className={cx(styles.pick, className)}>
      <input
        id={id}
        type="file"
        className={cx('sr-only', styles.pickInput)}
        disabled={disabled}
        onChange={(event) => {
          const files = [...event.target.files];
          event.target.value = '';
          if (files.length) onPick(files);
        }}
        {...rest}
      />
      <label htmlFor={id} className={cx(buttonStyles.button, buttonStyles.secondary)}>
        <Icon size={20} aria-hidden="true" />
        {children}
      </label>
    </span>
  );
}

export function FilePicker({ lessonId, item, label, files, error, disabled, onBusyChange }) {
  const id = useId();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(null);
  const [problems, setProblems] = useState([]);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['submission', lessonId] });
  const removal = useApiMutation((file) => deleteSubmissionFile(file.id), { invalidate: ['submission'], successMessage: t('Đã xóa tệp.') });

  // Gửi lần lượt từng tệp: mạng yếu thì các tệp đã xong vẫn được giữ.
  const upload = async (picked) => {
    const found = [];
    const room = MAX_FILES - files.length;
    if (picked.length > room) found.push(t('Mỗi mục nộp tối đa {MAX_FILES} tệp. {count} tệp sau cùng chưa được thêm.', { MAX_FILES, count: picked.length - room }));
    const valid = picked.slice(0, room).filter((file) => {
      const problem = checkFile(file, FILE_RULES);
      if (problem) found.push(`${file.name}: ${problem}`);
      return !problem;
    });
    setProblems(found);
    onBusyChange(item.id, true);
    for (const [index, file] of valid.entries()) {
      const show = (progress) => setUploading({ name: file.name, number: index + 1, count: valid.length, progress });
      show(0);
      try {
        await uploadSubmissionFile(lessonId, item.id, file, { onProgress: show });
      } catch (uploadError) {
        found.push(`${file.name}: ${uploadError.message}`);
        setProblems([...found]);
      }
    }
    await refresh();
    setUploading(null);
    onBusyChange(item.id, false);
  };

  const isFull = files.length >= MAX_FILES;
  const isBlocked = disabled || Boolean(uploading) || isFull;
  const message = problems.join(' ') || error;
  const described = { 'aria-describedby': `${id}-hint ${id}-error`, 'aria-invalid': message ? true : undefined };
  return (
    <div role="group" aria-labelledby={`${id}-label`} className={styles.picker}>
      <p id={`${id}-label`} className={styles.prompt}>
        {label}
        {item.isRequired && <span className={styles.required}> {t('(bắt buộc)')}</span>}
      </p>
      {files.length > 0 && (
        <ul className={styles.picked}>
          {files.map((file) => (
            <li key={file.id}>
              {file.mime.startsWith('image/') ? <img src={submissionFileUrl(file.id)} alt="" loading="lazy" /> : <FileText size={24} aria-hidden="true" className={styles.pickedIcon} />}
              <a href={submissionFileUrl(file.id)} target="_blank" rel="noopener">
                {file.name}
                <span className={styles.detail}>{formatSize(file.size)}</span>
              </a>
              <IconButton icon={Trash2} label={t('Xóa tệp {name}', { name: file.name })} disabled={disabled || removal.isPending} onClick={() => removal.mutate(file)} />
            </li>
          ))}
        </ul>
      )}
      {!isFull && (
        <div className={styles.pickers}>
          <PickButton icon={Upload} multiple accept={ACCEPT} disabled={isBlocked} onPick={upload} {...described}>
            {files.length > 0 ? t('Thêm tệp') : t('Chọn tệp')}
          </PickButton>
          <PickButton icon={Camera} accept="image/jpeg" capture="environment" disabled={isBlocked} onPick={upload} className={styles.camera} {...described}>
            {t('Chụp ảnh')}
          </PickButton>
        </div>
      )}
      <p id={`${id}-hint`} className={styles.detail}>
        {t('Ảnh, video, PDF, Word, PowerPoint hoặc zip. Tối đa {MAX_FILES} tệp.', { MAX_FILES })}
      </p>
      {uploading && (
        <ProgressBar
          label={t('Đang tải {name}', { name: uploading.name })}
          value={uploading.progress}
          max={100}
          text={`${uploading.count > 1 ? t('Tệp {number}/{count}: ', { number: uploading.number, count: uploading.count }) : ''}${uploading.progress < 100 ? t('đang tải {progress}%', { progress: uploading.progress }) : t('đang xử lý...')}`}
        />
      )}
      <FieldError id={`${id}-error`}>{message}</FieldError>
    </div>
  );
}
