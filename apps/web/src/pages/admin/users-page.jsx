import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { Avatar } from '../../components/avatar.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button, ButtonLink } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listUsers } from '../../features/users/api/users-api.js';
import { UserStatusDialog } from '../../features/users/components/user-status-dialog.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDate } from '../../utils/format.js';
import { NAME_SORTS, ROLE_LABELS, toOptions, USER_STATUS } from '../../utils/labels.js';

export function UsersPage() {
  const { params, setParam } = useListParams({ q: '', role: '', status: '', sort: '-createdAt' });
  const [changing, setChanging] = useState(null);
  const query = useListQuery(['users', 'list'], params, listUsers);

  return (
    <>
      <PageHeader title="Tài khoản">
        <ButtonLink to="/admin/users/new" variant="primary" icon={UserPlus}>
          Tạo tài khoản
        </ButtonLink>
      </PageHeader>
      <FilterBar label="Lọc tài khoản">
        <SearchField label="Tìm kiếm" placeholder="Tên, email, tên tài khoản" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Vai trò" allLabel="Mọi vai trò" options={toOptions(ROLE_LABELS)} value={params.role} onChange={(value) => setParam('role', value)} />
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
                          <span key={text} className={formStyles.identity}>
                            {text}
                          </span>
                        ))}
                      </span>
                    </span>
                  ),
                },
                { key: 'role', header: 'Vai trò', nowrap: true, render: ({ role }) => ROLE_LABELS[role] },
                { key: 'status', header: 'Trạng thái', render: ({ status }) => <StatusBadge map={USER_STATUS} value={status} /> },
                { key: 'createdAt', lowPriority: true, header: 'Ngày tạo', nowrap: true, render: ({ createdAt }) => formatDate(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  header: 'Thao tác',
                  hideHeader: true,
                  align: 'right',
                  nowrap: true,
                  render: (user) => (
                    <Button onClick={() => setChanging(user)} aria-label={`${user.status === 'active' ? 'Khóa' : 'Mở khóa'} tài khoản ${user.fullName}`}>
                      {user.status === 'active' ? 'Khóa' : 'Mở khóa'}
                    </Button>
                  ),
                },
              ]}
            />
            <Pagination meta={meta} unit="tài khoản" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {changing && <UserStatusDialog user={changing} onClose={() => setChanging(null)} />}
    </>
  );
}
