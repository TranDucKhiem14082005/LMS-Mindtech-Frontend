import { useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { FilterBar, FilterSelect } from '../../components/filter-bar.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { deleteReadNotifications, listNotifications } from '../../features/notifications/api/notifications-api.js';
import { NotificationList } from '../../features/notifications/components/notification-list.jsx';
import { useMarkAllRead } from '../../features/notifications/hooks/use-notifications.js';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';

export function NotificationsPage() {
  const { params, setParam } = useListParams({ unread: '' });
  const query = useListQuery(['notifications', 'list'], params, listNotifications);
  const readAll = useMarkAllRead();
  const [isDeleting, setIsDeleting] = useState(false);
  return (
    <>
      <PageHeader title="Thông báo">
        <Button icon={CheckCheck} loading={readAll.isPending} onClick={() => readAll.mutate()}>
          Đọc tất cả
        </Button>
        <Button icon={Trash2} onClick={() => setIsDeleting(true)}>
          Xóa thông báo đã đọc
        </Button>
      </PageHeader>
      <FilterBar label="Lọc thông báo">
        <FilterSelect label="Hiển thị" allLabel="Tất cả" options={[['true', 'Chưa đọc']]} value={params.unread} onChange={(value) => setParam('unread', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState icon={Bell} title={params.unread ? 'Không còn thông báo chưa đọc' : 'Chưa có thông báo'} />}
      >
        {({ data, meta }) => (
          <>
            <NotificationList items={data} />
            <Pagination meta={meta} unit="thông báo" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {isDeleting && (
        <DeleteDialog title="Xóa thông báo đã đọc?" remove={deleteReadNotifications} invalidate={['notifications']} successMessage="Đã xóa thông báo đã đọc." onClose={() => setIsDeleting(false)}>
          <p>Thông báo chưa đọc vẫn được giữ lại.</p>
        </DeleteDialog>
      )}
    </>
  );
}
