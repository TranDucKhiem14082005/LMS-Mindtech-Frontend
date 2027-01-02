import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { EnrollmentList } from '../../features/enrollments/components/enrollment-list.jsx';
import { t } from '../../i18n/i18n.js';

export function EnrollmentsPage() {
  const [isCreating, setIsCreating] = useState(false);
  return (
    <>
      <PageHeader title={t('Đăng ký và xếp lớp')}>
        <Button variant="primary" icon={UserPlus} onClick={() => setIsCreating(true)}>
          {t('Thêm học sinh vào khóa')}
        </Button>
      </PageHeader>
      <EnrollmentList />
      {isCreating && <CreateEnrollmentDialog onClose={() => setIsCreating(false)} />}
    </>
  );
}
