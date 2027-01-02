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
import { t } from '../../i18n/i18n.js';

export function NotificationsPage() {
  const { params, setParam } = useListParams({ unread: '' });
  const query = useListQuery(['notifications', 'list'], params, listNotifications);
  const readAll = useMarkAllRead();
  const [isDeleting, setIsDeleting] = useState(false);
  return (
    <>
      <PageHeader title={t('Thông báo')}>
        <Button icon={CheckCheck} loading={readAll.isPending} onClick={() => readAll.mutate()}>
          {t('Đọc tất cả')}
        </Button>
        <Button icon={Trash2} onClick={() => setIsDeleting(true)}>
          {t('Xóa thông báo đã đọc')}
        </Button>
      </PageHeader>
      <FilterBar label={t('Lọc thông báo')}>
        <FilterSelect label={t('Hiển thị')} allLabel={t('Tất cả')} options={[['true', t('Chưa đọc')]]} value={params.unread} onChange={(value) => setParam('unread', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState icon={Bell} title={params.unread ? t('Không còn thông báo chưa đọc') : t('Chưa có thông báo')} />}
      >
        {({ data, meta }) => (
          <>
            <NotificationList items={data} />
            <Pagination meta={meta} unit={t('thông báo')} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {isDeleting && (
        <DeleteDialog title={t('Xóa thông báo đã đọc?')} remove={deleteReadNotifications} invalidate={['notifications']} successMessage={t('Đã xóa thông báo đã đọc.')} onClose={() => setIsDeleting(false)}>
          <p>{t('Thông báo chưa đọc vẫn được giữ lại.')}</p>
        </DeleteDialog>
      )}
    </>
  );
}
