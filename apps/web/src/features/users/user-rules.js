import { t } from '../../i18n/i18n.js';

export function passwordProblem(password) {
  if (!password) return t('Nhập mật khẩu.');
  const bytes = new TextEncoder().encode(password).length;
  if (bytes < 8) return t('Mật khẩu cần ít nhất 8 ký tự.');
  if (bytes > 72) return t('Mật khẩu quá dài.');
  return null;
}

export function userProblems(values) {
  const email = values.email.trim();
  const username = values.username.trim();
  return {
    fullName: !values.fullName.trim() && t('Nhập họ và tên.'),
    email: !email && !username ? t('Nhập email hoặc tên tài khoản.') : email && !/^\S+@\S+\.\S+$/.test(email) && t('Email không đúng định dạng.'),
    username: username && !/^[a-z0-9._-]{3,50}$/i.test(username) && t('Dùng 3-50 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.'),
  };
}
