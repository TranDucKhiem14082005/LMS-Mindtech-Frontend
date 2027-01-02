import { StatusBadge } from '../../../components/badge.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { AUDIT_ACTIONS } from '../../../utils/labels.js';
import { useLessonHistory } from '../hooks/use-lessons.js';

export function LessonHistoryDialog({ lesson, onClose }) {
  const query = useLessonHistory(lesson.id);
  return (
    <Dialog title={t('Lịch sử mở, khóa: {name}', { name: lesson.title })} onClose={onClose} wide>
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<EmptyState title={t('Chưa có lịch sử')}>{t('Mỗi lần mở hoặc khóa bài sẽ được ghi ở đây.')}</EmptyState>}>
        {(items) => (
          <DataTable
            caption={t('Lịch sử mở, khóa bài')}
            rows={items}
            rowKey={({ id }) => id}
            columns={[
              { key: 'action', header: t('Thao tác'), nowrap: true, render: ({ action }) => <StatusBadge map={AUDIT_ACTIONS} value={action} /> },
              { key: 'class', header: t('Lớp'), render: ({ class: courseClass }) => courseClass?.name ?? '-' },
              { key: 'actor', header: t('Người thực hiện'), render: ({ actor }) => actor?.fullName ?? '-' },
              { key: 'createdAt', header: t('Thời điểm'), nowrap: true, render: ({ createdAt }) => formatDateTime(createdAt) },
            ]}
          />
        )}
      </QueryView>
    </Dialog>
  );
}
