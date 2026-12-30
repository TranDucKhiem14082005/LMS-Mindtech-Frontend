import { PageHeader } from '../../components/page-header.jsx';
import { Calendar } from '../../features/schedule/components/calendar.jsx';
import { NextSession } from '../../features/schedule/components/next-session.jsx';
import { useCalendarState } from '../../features/schedule/hooks/use-calendar-state.js';
import { classTitle } from '../../utils/labels.js';

const describe = ({ course, class: courseClass, teachers }) => ({
  title: course.name,
  to: `/student/courses/${course.id}`,
  lines: [classTitle(courseClass.name).replace(/^l/, 'L'), teachers.length > 0 && `Giáo viên: ${teachers.join(', ')}`],
});

export function CalendarPage() {
  const state = useCalendarState();
  return (
    <>
      <PageHeader title="Lịch học của em" lead="Bấm vào một ngày để xem em học gì." />
      <NextSession describe={describe} />
      <Calendar state={state} describe={describe} nameOf={({ course }) => course.name} />
    </>
  );
}
