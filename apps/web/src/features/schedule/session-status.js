import { Ban, CalendarClock, CirclePlus } from 'lucide-react';

export const SESSION_STATUS = {
  scheduled: { label: 'Theo lịch', tone: 'cool' },
  moved: { label: 'Đã dời', tone: 'warm', icon: CalendarClock },
  extra: { label: 'Học bù', tone: 'success', icon: CirclePlus },
  cancelled: { label: 'Nghỉ', tone: 'neutral', icon: Ban },
};
