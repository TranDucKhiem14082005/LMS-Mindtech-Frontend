import { useSearchParams } from 'react-router-dom';
import { isDay, vietnamNow } from '../calendar-dates.js';

// Ngày đang chọn và kiểu xem nằm trên URL để bấm quay lại vẫn đúng chỗ.
export function useCalendarState() {
  const [params, setParams] = useSearchParams();
  const today = vietnamNow().day;
  const requested = params.get('date');
  const update = (changes) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        Object.entries(changes).forEach(([key, value]) => next.set(key, value));
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  return {
    today,
    date: isDay(requested) ? requested : today,
    view: params.get('view') === 'week' ? 'week' : 'month',
    setDate: (date) => update({ date }),
    setView: (view) => update({ view }),
  };
}
