import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Avatar } from '../../components/avatar.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { FileUpload, IMAGE_RULES } from '../../components/file-upload.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { listEnrollments } from '../../features/enrollments/api/enrollments-api.js';
import { deleteAvatar, getUser, updateUser, uploadAvatar } from '../../features/users/api/users-api.js';
import { DeleteUserDialog } from '../../features/users/components/delete-user-dialog.jsx';
import { ResetPasswordDialog } from '../../features/users/components/reset-password-dialog.jsx';
import { UserForm } from '../../features/users/components/user-form.jsx';
import { UserStatusDialog } from '../../features/users/components/user-status-dialog.jsx';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDateTime } from '../../utils/format.js';
import { ENROLLMENT_STATUS, ROLE_LABELS, USER_STATUS } from '../../utils/labels.js';

function StudentCourses({ studentId }) {
  const query = useListQuery(['enrollments', studentId], { studentId, pageSize: 100 }, listEnrollments);
  return (
    <Section title="Khóa học đã đăng ký">
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<EmptyState title="Học sinh chưa đăng ký khóa nào" />}>
        {({ data }) => (
          <DataTable
            caption="Khóa học đã đăng ký"
            rows={data}
            rowKey={({ id }) => id}
            columns={[
              { key: 'course', header: 'Khóa học', render: ({ course }) => <strong>{course.name}</strong> },
              { key: 'status', header: 'Trạng thái', render: ({ status }) => <StatusBadge map={ENROLLMENT_STATUS} value={status} /> },
              {
                key: 'progress',
                header: 'Tiến trình',
                render: ({ course, grantedAt }) => (grantedAt ? <Link to={`/admin/courses/${course.id}/students/${studentId}`}>Xem tiến trình</Link> : '-'),
              },
            ]}
          />
        )}
      </QueryView>
    </Section>
  );
}

function UserDetail({ user }) {
  const [dialog, setDialog] = useState(null);
  const { user: me, refresh } = useAuth();
  const navigate = useNavigate();
  const refreshSelf = () => (me.id === user.id ? refresh() : undefined);
  const mutation = useApiMutation((body) => updateUser(user.id, body), {
    invalidate: ['users', 'user', 'dashboard'],
    toastError: false,
    successMessage: 'Đã lưu thay đổi.',
    onSuccess: refreshSelf,
  });
  const close = () => setDialog(null);

  return (
    <>
      <PageHeader
        title={user.fullName}
        backTo="/admin/users"
        backLabel="Tài khoản"
        meta={
          <>
            <span>{ROLE_LABELS[user.role]}</span>
            <StatusBadge map={USER_STATUS} value={user.status} />
            <span>
              Tạo {formatDateTime(user.createdAt)}, cập nhật {formatDateTime(user.updatedAt)}
            </span>
          </>
        }
      >
        <Button onClick={() => setDialog('password')}>Đặt lại mật khẩu</Button>
        <Button variant={{ active: 'danger', pending: 'primary' }[user.status]} onClick={() => setDialog('status')}>
          {{ active: 'Khóa tài khoản', locked: 'Mở khóa', pending: 'Duyệt tài khoản' }[user.status]}
        </Button>
        {me.id !== user.id && (
          <Button icon={Trash2} onClick={() => setDialog('delete')}>
            {user.status === 'pending' ? 'Từ chối' : 'Xóa tài khoản'}
          </Button>
        )}
      </PageHeader>
      <Section title="Ảnh đại diện">
        <div className={formStyles.avatarRow}>
          <Avatar user={user} large />
          <FileUpload
            label="Tải ảnh lên"
            hint="jpg, png, webp hoặc gif, tối đa 5 MB"
            rules={IMAGE_RULES}
            upload={(file, options) => uploadAvatar(user.id, file, options)}
            invalidate={['users', 'user']}
            successMessage="Đã cập nhật ảnh đại diện."
            onUploaded={refreshSelf}
          />
          {user.hasAvatar && (
            <Button icon={Trash2} onClick={() => setDialog('avatar')}>
              Xóa ảnh
            </Button>
          )}
        </div>
      </Section>
      <Section title="Thông tin tài khoản">
        <UserForm user={user} mutation={mutation} />
      </Section>
      {user.role === 'student' && <StudentCourses studentId={user.id} />}
      {dialog === 'password' && <ResetPasswordDialog user={user} onClose={close} />}
      {dialog === 'status' && <UserStatusDialog user={user} onClose={close} />}
      {dialog === 'delete' && <DeleteUserDialog user={user} onDeleted={() => navigate('/admin/users', { replace: true })} onClose={close} />}
      {dialog === 'avatar' && (
        <DeleteDialog
          title="Xóa ảnh đại diện?"
          confirmLabel="Xóa ảnh"
          remove={() => deleteAvatar(user.id)}
          invalidate={['users', 'user']}
          successMessage="Đã xóa ảnh đại diện."
          onDeleted={refreshSelf}
          onClose={close}
        >
          <p>
            <strong>{user.fullName}</strong> sẽ hiện bằng chữ cái đầu của tên.
          </p>
        </DeleteDialog>
      )}
    </>
  );
}

export function UserDetailPage() {
  const { userId } = useParams();
  const query = useQuery({ queryKey: ['user', userId], queryFn: ({ signal }) => getUser(userId, signal) });
  return <QueryView query={query}>{(user) => <UserDetail key={user.id} user={user} />}</QueryView>;
}
