export function trialFields({ formParent, formPhone, formStudent, formEmail, hasEmail }) {
  return [
    { name: 'parentName', label: formParent, required: true, autoComplete: 'name', maxLength: 100 },
    { name: 'phone', label: formPhone, required: true, type: 'tel', autoComplete: 'tel', maxLength: 20 },
    { name: 'studentName', label: formStudent, required: true, autoComplete: 'off', maxLength: 100 },
    hasEmail && { name: 'email', label: formEmail, type: 'email', autoComplete: 'email', maxLength: 254 },
  ].filter(Boolean);
}

// Nhãn bắt đầu bằng chữ viết tắt (SĐT) thì giữ nguyên chữ hoa.
const inSentence = (label) => (/^\p{Lu}\p{Lu}/u.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1));

export function validate(values, fields, t) {
  const errors = {};
  for (const { name, label, required } of fields) {
    if (required && !values[name]?.trim()) errors[name] = t('Nhập {label}.', { label: inSentence(label) });
  }
  return errors;
}

export const failedMessage = (phone, t) =>
  phone ? t('Chưa gửi được đăng ký. Vui lòng thử lại hoặc gọi {phone}.', { phone }) : t('Chưa gửi được đăng ký. Vui lòng thử lại sau ít phút.');
