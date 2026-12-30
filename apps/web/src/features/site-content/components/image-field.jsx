import { useId } from 'react';
import { FieldError, SelectField } from '../../../components/fields.jsx';
import { FileUpload, IMAGE_RULES } from '../../../components/file-upload.jsx';
import { cx } from '../../../utils/class-names.js';
import { uploadSiteImage } from '../api/site-content-api.js';
import { BUILT_IN_OPTIONS, imageSrc, isBuiltIn } from '../site-images.js';
import styles from './site-form.module.css';

export function ImageField({ name, label, hint, isOptional, value, error, onChange }) {
  const id = useId();
  const options = [...(isOptional ? [['', 'Không dùng ảnh']] : []), ...(value && !isBuiltIn(value) ? [[value, 'Ảnh đã tải lên']] : []), ...BUILT_IN_OPTIONS];
  return (
    <div role="group" aria-labelledby={id} className={styles.imageField}>
      <p id={id} className={styles.label}>
        {label}
      </p>
      <div className={styles.imageRow}>
        {value ? <img src={imageSrc(value)} alt={`${label} đang dùng`} className={cx(styles.preview, name === 'logo' && styles.logo)} /> : <p className={cx(styles.preview, styles.noImage)}>Chưa có ảnh</p>}
        <div className={styles.imageActions}>
          <FileUpload
            label="Tải ảnh lên"
            hint={`jpg, png, webp hoặc gif, tối đa 5 MB. ${hint ?? ''}`}
            rules={IMAGE_RULES}
            upload={uploadSiteImage}
            successMessage="Đã tải ảnh lên. Bấm Lưu để dùng ảnh này."
            onUploaded={(image) => onChange(image.id)}
          />
          <SelectField label="Hoặc chọn ảnh có sẵn" options={options} value={value} onChange={(event) => onChange(event.target.value)} />
        </div>
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}
