import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookPlus, Eye, KeyRound, Lock, LockOpen, Trash2, UserPlus } from 'lucide-react';
import { ActionMenu } from '../../components/action-menu.jsx';
import { Avatar } from '../../components/avatar.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button, ButtonLink } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { CreateEnrollmentDialog } from '../../features/enrollments/components/create-enrollment-dialog.jsx';
import { QuickViews } from '../../components/quick-views.jsx';
import { listUsers } from '../../features/users/api/users-api.js';
import { DeleteUserDialog } from '../../features/users/components/delete-user-dialog.jsx';
import { ResetPasswordDialog } from '../../features/users/components/reset-password-dialog.jsx';
import { UserStatusDialog } from '../../features/users/components/user-status-dialog.jsx';
import { UserViewDialog } from '../../features/users/components/user-view-dialog.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDate } from '../../utils/format.js';
import { NAME_SORTS, ROLE_LABELS, toOptions, USER_STATUS } from '../../utils/labels.js';
import styles from './users-page.module.css';

const VIEWS = [
  { id: '', text: 'Tất cả', params: { role: '' } },
  ...['student', 'teacher', 'admin'].map((role) => ({ id: role, text: ROLE_LABELS[role], params: { role } })),
];

export function UsersPage() {
  const { params, setParam } = useListParams({ q: '', role: '', status: '', sort: '-createdAt' });
  const [{ dialog, target }, setOpen] = useState({});
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const query = useListQuery(['users', 'list'], params, listUsers);
  const open = (name, user) => () => setOpen({ dialog: name, target: user });
  const close = () => setOpen({});
  const stepBackIfEmpty = () => query.data?.data.length === 1 && params.page > 1 && setParam('page', params.page - 1);

  return (
    <>
      <PageHeader title="Tài khoản">
        <ButtonLink to="/admin/users/new" variant="primary" icon={UserPlus}>
          Tạo tài khoản
        </ButtonLink>
      </PageHeader>
      <QuickViews label="Xem theo vai trò" views={VIEWS} current={params.role} />
      <FilterBar label="Lọc tài khoản">
        <SearchField label="Tìm kiếm" placeholder="Tên, email, tên tài khoản" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Trạng thái" allLabel="Mọi trạng thái" options={toOptions(USER_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        <FilterSelect label="Sắp xếp" options={NAME_SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<EmptyState title="Không có tài khoản phù hợp">Thử đổi từ khóa hoặc bộ lọc.</EmptyState>}>
        {({ data, meta }) => (
          <>
            <DataTable
              caption="Danh sách tài khoản"
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'name',
                  header: 'Tài khoản',
                  render: (user) => (
                    <span className={formStyles.person}>
                      <Avatar user={user} />
                      <span>
                        <Link to={`/admin/users/${user.id}`} className={formStyles.strong}>
                          {user.fullName}
                        </Link>
                        {[user.email, user.username].filter(Boolean).map((text) => (
                          <span key={text} className={`${formStyles.identity} ${styles.identity}`}>
                            {text}
                          </span>
                        ))}
                      </span>
                    </span>
                  ),
                },
                {
                  key: 'role',
                  header: 'Vai trò',
                  render: ({ role, status }) => (
                    <div className={styles.role}>
                      {ROLE_LABELS[role]}
                      <StatusBadge map={USER_STATUS} value={status} />
                    </div>
                  ),
                },
                { key: 'createdAt', lowPriority: true, header: 'Ngày tạo', nowrap: true, render: ({ createdAt }) => formatDate(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  header: 'Thao tác',
                  hideHeader: true,
                  align: 'right',
                  nowrap: true,
                  render: (user) => (
                    <div className={styles.actions}>
                      <Button onClick={() => navigate(`/admin/users/${user.id}`)} aria-label={`Sửa: ${user.fullName}`}>
                        Sửa
                      </Button>
                      <ActionMenu
                        label={`Thao tác khác: ${user.fullName}`}
                        items={[
                          { label: 'Xem nhanh', icon: Eye, onSelect: open('view', user) },
                          user.role === 'student' && user.status === 'active' && { label: 'Bổ sung khóa', icon: BookPlus, onSelect: open('course', user) },
                          { label: 'Đặt lại mật khẩu', icon: KeyRound, onSelect: open('password', user) },
                          user.status === 'active'
                            ? { label: 'Khóa tài khoản', icon: Lock, danger: true, onSelect: open('status', user) }
                            : { label: 'Mở khóa tài khoản', icon: LockOpen, onSelect: open('status', user) },
                          { label: 'Xóa tài khoản', icon: Trash2, danger: true, disabled: user.id === me.id, onSelect: open('delete', user) },
                        ]}
                      />
                    </div>
                  ),
                },
              ]}
            />
            <Pagination meta={meta} unit="tài khoản" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {dialog === 'view' && <UserViewDialog user={target} onClose={close} />}
      {dialog === 'course' && <CreateEnrollmentDialog student={target} onClose={close} />}
      {dialog === 'password' && <ResetPasswordDialog user={target} onClose={close} />}
      {dialog === 'status' && <UserStatusDialog user={target} onClose={close} />}
      {dialog === 'delete' && <DeleteUserDialog user={target} onDeleted={stepBackIfEmpty} onClose={close} />}
    </>
  );
}
