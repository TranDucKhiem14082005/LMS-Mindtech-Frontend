import { PageHeader } from '../../components/page-header.jsx';
import { Calendar } from '../../features/schedule/components/calendar.jsx';
import { NextSession } from '../../features/schedule/components/next-session.jsx';
import { useCalendarState } from '../../features/schedule/hooks/use-calendar-state.js';

const describe = ({ course, class: courseClass, teachers }) => ({
  title: courseClass.name,
  to: `/teacher/classes/${courseClass.id}`,
  lines: [course.name, teachers.length > 1 && `Giáo viên: ${teachers.join(', ')}`],
});

export function CalendarPage() {
  const state = useCalendarState();
  return (
    <>
      <PageHeader title="Lịch dạy" lead="Các buổi của những lớp bạn dạy. Cần đổi lịch thì báo Admin." />
      <NextSession describe={describe} />
      <Calendar state={state} describe={describe} />
    </>
  );
}
