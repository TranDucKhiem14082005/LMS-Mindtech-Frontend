import { useState } from 'react';
import { Ban, CalendarPlus, CalendarClock, Pencil, RotateCcw, Trash2, UserCheck } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Section } from '../../../components/section.jsx';
import { QueryView } from '../../../components/states.jsx';
import { rich, t } from '../../../i18n/i18n.js';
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

const describe = ({ course, teachers }) => ({ title: course.name, lines: [teachers.length > 0 ? t('Giáo viên: {teachers}', { teachers: teachers.join(', ') }) : t('Chưa có giáo viên')] });

function Viewers({ teachers, onEdit }) {
  if (teachers.length > 0) {
    return (
      <p className={styles.viewers}>
        <UserCheck size={20} aria-hidden="true" />
        <span>
          {rich('Lịch hiện cho giáo viên {names} và học sinh của lớp.', { names: <strong>{teachers.map(({ fullName }) => fullName).join(', ')}</strong> })}
        </span>
      </p>
    );
  }
  return (
    <Alert tone="warning">
      <strong>{t('Lớp chưa có giáo viên nên chưa ai thấy lịch dạy.')}</strong> {t('Chọn giáo viên cho lớp, lịch sẽ hiện ngay ở tài khoản của họ.')}
      <div className={styles.alertAction}>
        <Button onClick={onEdit}>{t('Chọn giáo viên')}</Button>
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
      label={t('Thao tác: buổi {date}, {startTime}', { date: formatFullDay(session.date), startTime: session.startTime })}
      items={
        session.status === 'extra'
          ? [
              { label: t('Sửa buổi bù'), icon: Pencil, onSelect: () => open('edit', session) },
              { label: t('Xóa buổi bù'), icon: Trash2, danger: true, onSelect: () => open('remove', session) },
            ]
          : [
              { label: session.status === 'cancelled' ? t('Dời sang ngày khác') : t('Đổi buổi'), icon: CalendarClock, onSelect: () => open('move', session) },
              session.status !== 'cancelled' && { label: t('Cho nghỉ'), icon: Ban, onSelect: () => open('cancel', session) },
              session.status !== 'scheduled' && { label: t('Về lịch cũ'), icon: RotateCcw, onSelect: () => open('remove', session) },
            ]
      }
    />
  );

  return (
    <QueryView query={query}>
      {({ slots }) => (
        <>
          <Section
            title={t('Giờ học mỗi tuần')}
            description={isFinished ? t('Lớp đã kết thúc nên không đổi được lịch.') : formatPeriod(courseClass)}
            actions={
              !isFinished &&
              startDate && (
                <Button variant={slots.length ? 'secondary' : 'primary'} icon={Pencil} onClick={() => open('weekly')}>
                  {slots.length ? t('Sửa giờ học') : t('Đặt giờ học')}
                </Button>
              )
            }
          >
            {!startDate && !isFinished ? (
              <Alert tone="warning">
                <strong>{t('Lớp chưa có ngày khai giảng.')}</strong> {t('Nhập ngày khai giảng rồi mới đặt được giờ học.')}
                <div className={styles.alertAction}>
                  <Button onClick={() => setIsEditingClass(true)}>{t('Nhập ngày khai giảng')}</Button>
                </div>
              </Alert>
            ) : (
              <WeeklySlots slots={slots} emptyText={t('Chưa đặt giờ học. Đặt xong, lịch tự hiện các buổi cho giáo viên và học sinh của lớp.')} />
            )}
            {!isFinished && <Viewers teachers={teachers} onEdit={() => setIsEditingClass(true)} />}
          </Section>
          <Section
            title={t('Lịch các buổi')}
            description={isFinished ? undefined : t('Chọn ngày, rồi mở menu của buổi học để đổi buổi hoặc cho nghỉ.')}
            actions={
              !isFinished && (
                <Button icon={CalendarPlus} onClick={() => open('add', { date: state.date, startTime: slots[0]?.startTime ?? '', endTime: slots[0]?.endTime ?? '', note: '' })}>
                  {t('Thêm buổi bù')}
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
