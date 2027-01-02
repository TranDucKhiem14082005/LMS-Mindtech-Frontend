import { useState } from 'react';
import { ArrowRightLeft, ChartNoAxesColumn, Users } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { t } from '../../../i18n/i18n.js';
import { AssignClassDialog } from '../../enrollments/components/assign-class-dialog.jsx';
import { TransferDialog } from '../../enrollments/components/transfer-dialog.jsx';
import { toEnrollment } from './to-enrollment.js';

export function StudentRowActions({ row, course }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const enrollment = toEnrollment(row, course);
  const isGranted = row.enrollmentStatus === 'granted';
  return (
    <>
      <ActionMenu
        label={t('Thao tác: {fullName}', { fullName: row.student.fullName })}
        items={[
          { label: t('Xem kết quả'), icon: ChartNoAxesColumn, to: `/admin/courses/${course.id}/students/${row.student.id}` },
          isGranted && { label: row.class ? t('Đổi lớp') : t('Xếp lớp'), icon: Users, onSelect: () => setDialog('class') },
          isGranted && { label: t('Chuyển khóa'), icon: ArrowRightLeft, onSelect: () => setDialog('transfer') },
        ]}
      />
      {dialog === 'class' && <AssignClassDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'transfer' && <TransferDialog enrollment={enrollment} onClose={close} />}
    </>
  );
}
