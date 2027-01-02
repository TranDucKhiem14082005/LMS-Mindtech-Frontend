import { useState } from 'react';
import { SelectField, TextField } from '../../../components/fields.jsx';
import { t } from '../../../i18n/i18n.js';
import { isPageLink, PAGE_LINKS } from '../site-links.js';
import styles from './site-form.module.css';

const OTHER = 'other';

export function LinkField({ field, value, error, onChange }) {
  const { label, hint, required, emptyLabel, maxLength } = field;
  // Đang gõ địa chỉ riêng thì giữ nguyên ô nhập, kể cả khi chữ vừa gõ trùng một trang có sẵn.
  const [isTyping, setIsTyping] = useState(false);
  const isOther = isTyping || (value !== '' && !isPageLink(value));
  const options = [['', emptyLabel ?? (required ? t('Chọn trang cần mở') : t('Không mở trang nào'))], ...PAGE_LINKS, [OTHER, t('Địa chỉ khác')]];

  const choose = (choice) => {
    setIsTyping(choice === OTHER);
    onChange(choice === OTHER ? '' : choice);
  };

  return (
    <div className={styles.linkField}>
      <SelectField label={label} hint={hint} required={required} options={options} value={isOther ? OTHER : value} error={isOther ? null : error} onChange={(event) => choose(event.target.value)} />
      {isOther && (
        <TextField
          label={t('Địa chỉ khác')}
          hint={t('Trang ngoài bắt đầu bằng https://. Gọi điện dùng tel:, gửi email dùng mailto:')}
          inputMode="url"
          maxLength={maxLength}
          value={value}
          error={error}
          onChange={(event) => {
            setIsTyping(true);
            onChange(event.target.value);
          }}
        />
      )}
    </div>
  );
}
