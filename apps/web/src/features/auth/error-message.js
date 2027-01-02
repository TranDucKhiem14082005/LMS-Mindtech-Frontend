import { t } from '../../i18n/i18n.js';

export function messageOf(error, formMessage) {
  if (error?.code === 'RATE_LIMITED' && error.retryAfter) {
    return t('{message} Thử lại sau khoảng {Math} phút.', { message: error.message, Math: Math.ceil(error.retryAfter / 60) });
  }
  return formMessage;
}
