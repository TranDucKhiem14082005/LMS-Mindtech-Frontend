import { Ban, CalendarClock, CirclePlus } from 'lucide-react';
import { t } from '../../i18n/i18n.js';

export const SESSION_STATUS = {
  scheduled: { label: t('Theo lịch'), tone: 'cool' },
  moved: { label: t('Đã dời'), tone: 'warm', icon: CalendarClock },
  extra: { label: t('Học bù'), tone: 'success', icon: CirclePlus },
  cancelled: { label: t('Nghỉ'), tone: 'neutral', icon: Ban },
};
