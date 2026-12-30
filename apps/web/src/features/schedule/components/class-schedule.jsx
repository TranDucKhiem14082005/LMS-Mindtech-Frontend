import { useState } from 'react';
import { Ban, CalendarPlus, CalendarClock, Pencil, RotateCcw, Trash2, UserCheck } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Section } from '../../../components/section.jsx';
import { QueryView } from '../../../components/states.jsx';
import { formatPeriod } from '../../../utils/format.js';
import { ClassFormDialog } from '../../classes/components/class-form-dialog.jsx';
import { formatFullDay } from '../calendar-dates.js';
import { useCalendarState } from '../hooks/use-calendar-state.js';
import { useSchedule } from '../hooks/use-schedule.js';
import { Calendar } from './calendar.jsx';
import { CancelSessionDialog, RemoveChangeDialog, SessionFormDialog } from './session-dialogs.jsx';
import { WeeklySlots } from './weekly-slots.jsx';
import { WeeklyScheduleDialog } from './weekly-schedule-dialog.jsx';
import styles from './class-schedule.module.css';

const describe = ({ course, teachers }) => ({ title: course.name, lines: [teachers.length > 0 ? `Giáo viên: ${teachers.join(', ')}` : 'Chưa có giáo viên'] });

function Viewers({ teachers, onEdit }) {
  if (teachers.length > 0) {
    return (
      <p className={styles.viewers}>
        <UserCheck size={20} aria-hidden="true" />
        <span>
          Lịch hiện cho giáo viên <strong>{teachers.map(({ fullName }) => fullName).join(', ')}</strong> và học sinh của lớp.
        </span>
      </p>
    );
  }
  return (
    <Alert tone="warning">
      <strong>Lớp chưa có giáo viên nên chưa ai thấy lịch dạy.</strong> Chọn giáo viên cho lớp, lịch sẽ hiện ngay ở tài khoản của họ.
      <div className={styles.alertAction}>
        <Button onClick={onEdit}>Chọn giáo viên</Button>
      </div>
    </Alert>
  );
}

const DIALOGS = {
  move: (props) => <SessionFormDialog mode="move" {...props} />,
  add: (props) => <SessionFormDialog mode="add" {...props} />,
  edit: (props) => <SessionFormDialog mode="edit" {...props} />,
  cancel: ({ onSaved, ...props }) => <CancelSessionDialog {...props} />,
  remove: ({ onSaved, ...props }) => <RemoveChangeDialog {...props} />,
};

export function ClassSchedule({ courseClass }) {
  const { id: classId, course, status, startDate, teachers } = courseClass;
  const state = useCalendarState();
  const query = useSchedule(classId);
  const [dialog, setDialog] = useState(null);
  const [isEditingClass, setIsEditingClass] = useState(false);
  const isFinished = status === 'finished';
  const close = () => setDialog(null);
  const open = (type, session) => setDialog({ type, session });

  const renderActions = (session) => (
    <ActionMenu
      label={`Thao tác: buổi ${formatFullDay(session.date)}, ${session.startTime}`}
      items={
        session.status === 'extra'
          ? [
              { label: 'Sửa buổi bù', icon: Pencil, onSelect: () => open('edit', session) },
              { label: 'Xóa buổi bù', icon: Trash2, danger: true, onSelect: () => open('remove', session) },
            ]
          : [
              { label: session.status === 'cancelled' ? 'Dời sang ngày khác' : 'Đổi buổi', icon: CalendarClock, onSelect: () => open('move', session) },
              session.status !== 'cancelled' && { label: 'Cho nghỉ', icon: Ban, onSelect: () => open('cancel', session) },
              session.status !== 'scheduled' && { label: 'Về lịch cũ', icon: RotateCcw, onSelect: () => open('remove', session) },
            ]
      }
    />
  );

  return (
    <QueryView query={query}>
      {({ slots }) => (
        <>
          <Section
            title="Giờ học mỗi tuần"
            description={isFinished ? 'Lớp đã kết thúc nên không đổi được lịch.' : formatPeriod(courseClass)}
            actions={
              !isFinished &&
              startDate && (
                <Button variant={slots.length ? 'secondary' : 'primary'} icon={Pencil} onClick={() => open('weekly')}>
                  {slots.length ? 'Sửa giờ học' : 'Đặt giờ học'}
                </Button>
              )
            }
          >
            {!startDate && !isFinished ? (
              <Alert tone="warning">
                <strong>Lớp chưa có ngày khai giảng.</strong> Nhập ngày khai giảng rồi mới đặt được giờ học.
                <div className={styles.alertAction}>
                  <Button onClick={() => setIsEditingClass(true)}>Nhập ngày khai giảng</Button>
                </div>
              </Alert>
            ) : (
              <WeeklySlots slots={slots} emptyText="Chưa đặt giờ học. Đặt xong, lịch tự hiện các buổi cho giáo viên và học sinh của lớp." />
            )}
            {!isFinished && <Viewers teachers={teachers} onEdit={() => setIsEditingClass(true)} />}
          </Section>
          <Section
            title="Lịch các buổi"
            description={isFinished ? undefined : 'Chọn ngày, rồi mở menu của buổi học để đổi buổi hoặc cho nghỉ.'}
            actions={
              !isFinished && (
                <Button icon={CalendarPlus} onClick={() => open('add', { date: state.date, startTime: slots[0]?.startTime ?? '', endTime: slots[0]?.endTime ?? '', note: '' })}>
                  Thêm buổi bù
                </Button>
              )
            }
          >
            <Calendar state={state} classId={classId} describe={describe} nameOf={({ endTime }) => `- ${endTime}`} renderActions={isFinished ? undefined : renderActions} />
          </Section>
          {dialog?.type === 'weekly' && <WeeklyScheduleDialog classId={classId} slots={slots} onClose={close} />}
          {DIALOGS[dialog?.type]?.({ classId, session: dialog.session, onSaved: state.setDate, onClose: close })}
          {isEditingClass && <ClassFormDialog courseId={course.id} courseClass={courseClass} onClose={() => setIsEditingClass(false)} />}
        </>
      )}
    </QueryView>
  );
}
