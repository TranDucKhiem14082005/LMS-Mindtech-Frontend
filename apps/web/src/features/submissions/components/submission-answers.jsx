import { FileText } from 'lucide-react';
import { t } from '../../../i18n/i18n.js';
import { formatSize } from '../../../utils/format.js';
import { submissionFileUrl } from '../api/submissions-api.js';
import styles from './submissions.module.css';

function SubmittedFile({ file }) {
  const url = submissionFileUrl(file.id);
  const isImage = file.mime.startsWith('image/');
  const isVideo = file.mime.startsWith('video/');
  return (
    <li className={styles.file}>
      {isImage && (
        <a href={url} target="_blank" rel="noopener" className={styles.media} aria-label={t('Mở ảnh {name}', { name: file.name })}>
          <img src={url} alt={file.name} loading="lazy" />
        </a>
      )}
      {isVideo && <video src={url} controls preload="metadata" playsInline aria-label={file.name} className={styles.media} />}
      <a href={url} target="_blank" rel="noopener" className={styles.fileLink}>
        <FileText size={20} aria-hidden="true" />
        <span>
          {file.name}
          <span className={styles.detail}>{formatSize(file.size)}</span>
        </span>
      </a>
    </li>
  );
}

export function SubmissionAnswers({ answers }) {
  return (
    <ol className={styles.answers}>
      {answers.map(({ type, prompt, text, files }, index) => (
        <li key={index} className={styles.answerItem}>
          <p className={styles.prompt}>{`${index + 1}. ${prompt}`}</p>
          {type === 'text' && text && <p className={styles.answer}>{text}</p>}
          {files.length > 0 && (
            <ul className={styles.files}>
              {files.map((file) => (
                <SubmittedFile key={file.id} file={file} />
              ))}
            </ul>
          )}
          {!text && files.length === 0 && <p className={styles.detail}>{t('Không trả lời')}</p>}
        </li>
      ))}
    </ol>
  );
}
