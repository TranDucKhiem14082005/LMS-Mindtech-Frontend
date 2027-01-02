import { t } from '../../i18n/i18n.js';

export const TRANSITIONS = {
  pending: ['granted', 'confirmed', 'rejected', 'cancelled'],
  confirmed: ['granted', 'cancelled'],
  granted: ['revoked'],
  revoked: ['granted'],
  rejected: ['pending'],
  cancelled: ['pending'],
};
export const TRANSFERABLE = ['pending', 'confirmed', 'granted'];

export const classNote = (enrollment) => (enrollment.class ? t('Đã xếp vào "{name}".', { name: enrollment.class.name }) : t('Chưa xếp lớp.'));
