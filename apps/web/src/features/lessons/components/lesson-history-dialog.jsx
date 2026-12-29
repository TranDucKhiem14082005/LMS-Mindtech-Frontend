import { StatusBadge } from '../../../components/badge.jsx';
import { DataTable } from '../../../components/data-table.jsx';
import { Dialog } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { formatDateTime } from '../../../utils/format.js';
import { AUDIT_ACTIONS } from '../../../utils/labels.js';
import { useLessonHistory } from '../hooks/use-lessons.js';

export function LessonHistoryDialog({ lesson, onClose }) {
  const query = useLessonHistory(lesson.id);
  return (
    <Dialog title={`Lịch sử mở, khóa: ${lesson.title}`} onClose={onClose} wide>
      <QueryView query={query} isEmpty={(items) => items.length === 0} empty={<EmptyState title="Chưa có lịch sử">Mỗi lần mở hoặc khóa bài sẽ được ghi ở đây.</EmptyState>}>
        {(items) => (
          <DataTable
            caption="Lịch sử mở, khóa bài"
            rows={items}
            rowKey={({ id }) => id}
            columns={[
              { key: 'action', header: 'Thao tác', nowrap: true, render: ({ action }) => <StatusBadge map={AUDIT_ACTIONS} value={action} /> },
              { key: 'class', header: 'Lớp', render: ({ class: courseClass }) => courseClass?.name ?? '-' },
              { key: 'actor', header: 'Người thực hiện', render: ({ actor }) => actor?.fullName ?? '-' },
              { key: 'createdAt', header: 'Thời điểm', nowrap: true, render: ({ createdAt }) => formatDateTime(createdAt) },
            ]}
          />
        )}
      </QueryView>
    </Dialog>
  );
}
