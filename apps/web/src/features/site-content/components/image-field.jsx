import { useId } from 'react';
import { FieldError, SelectField } from '../../../components/fields.jsx';
import { FileUpload, IMAGE_RULES } from '../../../components/file-upload.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { uploadSiteImage } from '../api/site-content-api.js';
import { BUILT_IN_OPTIONS, imageSrc, isBuiltIn } from '../site-images.js';
import styles from './site-form.module.css';

export function ImageField({ name, label, hint, isOptional, value, error, onChange }) {
  const id = useId();
  const options = [...(isOptional ? [['', t('Không dùng ảnh')]] : []), ...(value && !isBuiltIn(value) ? [[value, t('Ảnh đã tải lên')]] : []), ...BUILT_IN_OPTIONS];
  return (
    <div role="group" aria-labelledby={id} className={styles.imageField}>
      <p id={id} className={styles.label}>
        {label}
      </p>
      <div className={styles.imageRow}>
        {value ? <img src={imageSrc(value)} alt={t('{label} đang dùng', { label })} className={cx(styles.preview, name === 'logo' && styles.logo)} /> : <p className={cx(styles.preview, styles.noImage)}>{t('Chưa có ảnh')}</p>}
        <div className={styles.imageActions}>
          <FileUpload
            label={t('Tải ảnh lên')}
            hint={t('jpg, png, webp hoặc gif, tối đa 5 MB. {hint}', { hint: hint ?? '' })}
            rules={IMAGE_RULES}
            upload={uploadSiteImage}
            successMessage={t('Đã tải ảnh lên. Bấm Lưu để dùng ảnh này.')}
            onUploaded={(image) => onChange(image.id)}
          />
          <SelectField label={t('Hoặc chọn ảnh có sẵn')} options={options} value={value} onChange={(event) => onChange(event.target.value)} />
        </div>
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}
