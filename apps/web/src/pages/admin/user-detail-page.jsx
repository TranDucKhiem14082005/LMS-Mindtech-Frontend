import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { BookPlus, KeyRound, Lock, LockOpen, Trash2 } from 'lucide-react';
import { Avatar } from '../../components/avatar.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { FileUpload, IMAGE_RULES } from '../../components/file-upload.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { EnrollmentActions } from '../../features/enrollments/components/enrollment-actions.jsx';
import { CourseAndClass, EnrollmentStatus } from '../../features/enrollments/components/enrollment-status.jsx';
import { useStudentEnrollments } from '../../features/enrollments/hooks/use-student-enrollments.js';
import { deleteAvatar, getUser, updateUser, uploadAvatar } from '../../features/users/api/users-api.js';
import { DeleteUserDialog } from '../../features/users/components/delete-user-dialog.jsx';
import { ResetPasswordDialog } from '../../features/users/components/reset-password-dialog.jsx';
import { UserForm } from '../../features/users/components/user-form.jsx';
import { UserStatusDialog } from '../../features/users/components/user-status-dialog.jsx';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import { rich, t } from '../../i18n/i18n.js';
import { formatDateTime } from '../../utils/format.js';
import { ROLE_LABELS, USER_STATUS } from '../../utils/labels.js';
import styles from './user-detail-page.module.css';

const ORDER = ['granted', 'confirmed', 'pending', 'revoked', 'rejected', 'cancelled'];
const byStatus = (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status);

function StudentCourses({ student }) {
  const [isAdding, setIsAdding] = useState(false);
  const query = useStudentEnrollments(student.id);
  const add = (
    <Button variant="primary" icon={BookPlus} disabled={student.status !== 'active'} onClick={() => setIsAdding(true)}>
      {t('Bổ sung khóa')}
    </Button>
  );
  return (
    <Section title={t('Khóa học và lớp')} actions={add}>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<EmptyState title={t('Học sinh chưa có khóa nào')}>{t('Bổ sung khóa để học sinh vào học.')}</EmptyState>}>
        {({ data }) => (
          <DataTable
            caption={t('Khóa học và lớp')}
            rows={data.toSorted(byStatus)}
            rowKey={({ id }) => id}
            columns={[
              { key: 'course', header: t('Khóa và lớp'), render: (row) => <CourseAndClass enrollment={row} /> },
              { key: 'status', header: t('Trạng thái'), render: (row) => <EnrollmentStatus enrollment={row} /> },
              { key: 'actions', header: t('Thao tác'), hideHeader: true, sticky: true, render: (row) => <EnrollmentActions enrollment={row} byCourse /> },
            ]}
          />
        )}
      </QueryView>
      {isAdding && <CreateEnrollmentDialog student={student} onClose={() => setIsAdding(false)} />}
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
    successMessage: t('Đã lưu thay đổi.'),
    onSuccess: refreshSelf,
  });
  const close = () => setDialog(null);

  return (
    <>
      <PageHeader
        title={user.fullName}
        backTo="/admin/users"
        backLabel={t('Tài khoản')}
        meta={
          <>
            <span>{ROLE_LABELS[user.role]}</span>
            <StatusBadge map={USER_STATUS} value={user.status} />
            <span>
              {t('Tạo {createdAt}, cập nhật {updatedAt}', { createdAt: formatDateTime(user.createdAt), updatedAt: formatDateTime(user.updatedAt) })}
            </span>
          </>
        }
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          {user.role === 'student' && <StudentCourses student={user} />}
          <Section title={t('Thông tin tài khoản')}>
            <UserForm user={user} mutation={mutation} />
          </Section>
        </div>
        <div className={styles.aside}>
          <Section title={t('Ảnh đại diện')}>
            <div className={styles.card}>
              <div className={styles.avatar}>
                <Avatar user={user} large />
              </div>
              <FileUpload
                label={t('Tải ảnh lên')}
                hint={t('jpg, png, webp hoặc gif, tối đa 5 MB')}
                rules={IMAGE_RULES}
                upload={(file, options) => uploadAvatar(user.id, file, options)}
                invalidate={['users', 'user']}
                successMessage={t('Đã cập nhật ảnh đại diện.')}
                onUploaded={refreshSelf}
              />
              {user.hasAvatar && (
                <Button icon={Trash2} block onClick={() => setDialog('avatar')}>
                  {t('Xóa ảnh')}
                </Button>
              )}
            </div>
          </Section>
          <Section title={t('Đăng nhập')}>
            <div className={styles.card}>
              <Button icon={KeyRound} block onClick={() => setDialog('password')}>
                {t('Đặt lại mật khẩu')}
              </Button>
              <Button icon={user.status === 'active' ? Lock : LockOpen} block onClick={() => setDialog('status')}>
                {user.status === 'active' ? t('Khóa tài khoản') : t('Mở khóa')}
              </Button>
              {me.id !== user.id && (
                <Button icon={Trash2} block onClick={() => setDialog('delete')}>
                  {t('Xóa tài khoản')}
                </Button>
              )}
            </div>
          </Section>
        </div>
      </div>
      {dialog === 'password' && <ResetPasswordDialog user={user} onClose={close} />}
      {dialog === 'status' && <UserStatusDialog user={user} onClose={close} />}
      {dialog === 'delete' && <DeleteUserDialog user={user} onDeleted={() => navigate('/admin/users', { replace: true })} onClose={close} />}
      {dialog === 'avatar' && (
        <DeleteDialog
          title={t('Xóa ảnh đại diện?')}
          confirmLabel={t('Xóa ảnh')}
          remove={() => deleteAvatar(user.id)}
          invalidate={['users', 'user']}
          successMessage={t('Đã xóa ảnh đại diện.')}
          onDeleted={refreshSelf}
          onClose={close}
        >
          <p>
            {rich('{name} sẽ hiện bằng chữ cái đầu của tên.', { name: <strong>{user.fullName}</strong> })}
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
