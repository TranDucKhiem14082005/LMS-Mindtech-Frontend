import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField } from '../../../components/fields.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { ConfirmDialog, Dialog, DialogActions } from '../../../components/dialog.jsx';
import { EntityPicker } from '../../../components/entity-picker.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { formatDateTime } from '../../../utils/format.js';
import { identityOf } from '../../../utils/labels.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { listUsers } from '../../users/api/users-api.js';
import { assignTeacher, listTeachers, revokeTeacher, updateTeacher } from '../api/courses-api.js';

function AssignDialog({ courseId, assignedIds, onClose }) {
  const [teacher, setTeacher] = useState(null);
  const mutation = useApiMutation(() => assignTeacher(courseId, teacher.id), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: () => `Đã phân công ${teacher.fullName}.`,
    onSuccess: onClose,
  });
  return (
    <Dialog title="Phân công giáo viên" onClose={onClose} busy={mutation.isPending}>
      <EntityPicker
        label="Chọn giáo viên"
        searchLabel="Tìm theo tên, email, tên tài khoản"
        queryKey={['users', 'teacher']}
        fetchPage={(params, signal) => listUsers({ ...params, role: 'teacher', status: 'active' }, signal)}
        value={teacher}
        onChange={setTeacher}
        renderItem={(user) => ({ title: user.fullName, detail: identityOf(user) })}
        disabledReason={(user) => (assignedIds.has(user.id) ? 'Đã được phân công' : null)}
        emptyText="Không tìm thấy giáo viên đang hoạt động."
      />
      <Alert tone="error">{mutation.error?.message}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Hủy
        </Button>
        <Button variant="primary" disabled={!teacher} loading={mutation.isPending} onClick={() => mutation.mutate()}>
          Phân công
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function RevokeDialog({ courseId, teacher, onClose }) {
  const mutation = useApiMutation(() => revokeTeacher(courseId, teacher.id), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: `Đã thu hồi quyền của ${teacher.fullName}.`,
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog title="Thu hồi quyền giáo viên?" confirmLabel="Thu hồi" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        <strong>{teacher.fullName}</strong> sẽ không vào được khóa học này nữa và bị gỡ khỏi mọi lớp của khóa. Các bài đã mở vẫn giữ nguyên.
      </p>
    </ConfirmDialog>
  );
}

function QuestionPermission({ courseId, teacher, isAllowed }) {
  const mutation = useApiMutation((canManageQuestions) => updateTeacher(courseId, teacher.id, { canManageQuestions }), {
    invalidate: CLASS_QUERIES,
    successMessage: (_saved, canManageQuestions) => (canManageQuestions ? `${teacher.fullName} soạn được câu hỏi của khóa này.` : `Đã tắt quyền soạn câu hỏi của ${teacher.fullName}.`),
  });
  return (
    <CheckboxField
      label="Cho phép"
      aria-label={`Cho phép ${teacher.fullName} soạn câu hỏi`}
      checked={mutation.isPending ? mutation.variables : isAllowed}
      aria-busy={mutation.isPending || undefined}
      onChange={(event) => !mutation.isPending && mutation.mutate(event.target.checked)}
    />
  );
}

export function CourseTeachers({ courseId }) {
  const [isAssigning, setIsAssigning] = useState(false);
  const [revoking, setRevoking] = useState(null);
  const query = useQuery({ queryKey: ['teachers', courseId], queryFn: ({ signal }) => listTeachers(courseId, signal) });

  return (
    <Section
      title="Giáo viên phụ trách"
      description="Người được vào khóa và soạn được câu hỏi ôn tập; bỏ chọn ở cột Soạn câu hỏi để tắt. Phân công dạy từng lớp ở tab Lớp học."
      actions={
        <Button variant="primary" icon={UserPlus} onClick={() => setIsAssigning(true)}>
          Phân công giáo viên
        </Button>
      }
    >
      <QueryView query={query} isEmpty={(rows) => rows.length === 0} empty={<EmptyState title="Chưa có giáo viên">Phân công ở đây, hoặc chọn giáo viên khi tạo lớp.</EmptyState>}>
        {(rows) => (
          <DataTable
            caption="Giáo viên phụ trách khóa học"
            rows={rows}
            rowKey={({ teacher }) => teacher.id}
            columns={[
              { key: 'name', header: 'Giáo viên', render: ({ teacher }) => <strong>{teacher.fullName}</strong> },
              { key: 'questions', header: 'Soạn câu hỏi', nowrap: true, render: ({ teacher, canManageQuestions }) => <QuestionPermission courseId={courseId} teacher={teacher} isAllowed={canManageQuestions} /> },
              { key: 'identity', header: 'Email / tên tài khoản', render: ({ teacher }) => identityOf(teacher) },
              { key: 'grantedAt', lowPriority: true, header: 'Phân công lúc', nowrap: true, render: ({ grantedAt }) => formatDateTime(grantedAt) },
              { key: 'actions', header: 'Thao tác', hideHeader: true, align: 'right', nowrap: true, render: ({ teacher }) => <Button onClick={() => setRevoking(teacher)} aria-label={`Thu hồi quyền: ${teacher.fullName}`}>Thu hồi</Button> },
            ]}
          />
        )}
      </QueryView>
      {isAssigning && <AssignDialog courseId={courseId} assignedIds={new Set(query.data?.map(({ teacher }) => teacher.id))} onClose={() => setIsAssigning(false)} />}
      {revoking && <RevokeDialog courseId={courseId} teacher={revoking} onClose={() => setRevoking(null)} />}
    </Section>
  );
}
