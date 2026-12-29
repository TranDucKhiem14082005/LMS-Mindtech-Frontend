import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { EnrollmentList } from '../../features/enrollments/components/enrollment-list.jsx';

export function EnrollmentsPage() {
  const [isCreating, setIsCreating] = useState(false);
  return (
    <>
      <PageHeader title="Đăng ký và cấp quyền">
        <Button variant="primary" icon={UserPlus} onClick={() => setIsCreating(true)}>
          Ghi nhận đăng ký
        </Button>
      </PageHeader>
      <EnrollmentList />
      {isCreating && <CreateEnrollmentDialog onClose={() => setIsCreating(false)} />}
    </>
  );
}
