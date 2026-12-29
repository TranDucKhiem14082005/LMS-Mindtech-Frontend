import { useState } from 'react';
import { CircleCheck, Pencil, PhoneCall, Plus, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../components/action-menu.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { deleteConsultation, listConsultations, updateConsultation } from '../../features/consultations/api/consultations-api.js';
import { ConsultationDialog } from '../../features/consultations/components/consultation-dialog.jsx';
import { ConsultationFormDialog } from '../../features/consultations/components/consultation-form-dialog.jsx';
import { QuickViews } from '../../components/quick-views.jsx';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDateTime } from '../../utils/format.js';
import { CONSULTATION_STATUS } from '../../utils/labels.js';
import styles from './consultations-page.module.css';

const SORTS = [
  ['-createdAt', 'Mới gửi trước'],
  ['createdAt', 'Cũ trước'],
];
const VIEWS = [
  { id: '', text: 'Tất cả', params: { status: '' } },
  { id: 'new', text: 'Chờ gọi', params: { status: 'new' } },
  { id: 'contacted', text: 'Đã liên hệ', params: { status: 'contacted' } },
  { id: 'closed', text: 'Đã xong', params: { status: 'closed' } },
];
const NEW_ONLY = { status: 'new', pageSize: 1 };

function ConsultationActions({ request, onOpen }) {
  const { parentName, status } = request;
  const mark = useApiMutation((next) => updateConsultation(request.id, { status: next }), {
    invalidate: ['consultations', 'dashboard'],
    successMessage: (_saved, next) => `${parentName}: ${CONSULTATION_STATUS[next].label.toLowerCase()}.`,
  });
  return (
    <div className={formStyles.inline}>
      <Button loading={mark.isPending} onClick={() => onOpen('process', request)} aria-label={`Xử lý: ${parentName}`}>
        Xử lý
      </Button>
      <ActionMenu
        label={`Thao tác khác: ${parentName}`}
        items={[
          status === 'new' && { label: 'Đánh dấu đã liên hệ', icon: PhoneCall, onSelect: () => mark.mutate('contacted') },
          status !== 'closed' && { label: 'Đánh dấu đã xong', icon: CircleCheck, onSelect: () => mark.mutate('closed') },
          { label: 'Sửa thông tin', icon: Pencil, onSelect: () => onOpen('form', request) },
          { label: 'Xóa đăng ký', icon: Trash2, danger: true, onSelect: () => onOpen('delete', request) },
        ]}
      />
    </div>
  );
}

export function ConsultationsPage() {
  const { params, setParam } = useListParams({ q: '', status: '', sort: '-createdAt' });
  const query = useListQuery(['consultations', 'list'], params, listConsultations);
  const newCount = useListQuery(['consultations', 'count'], NEW_ONLY, listConsultations).data?.meta.total;
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  const stepBackIfEmpty = () => query.data?.data.length === 1 && params.page > 1 && setParam('page', params.page - 1);
  const hasFilter = Boolean(params.q || params.status);
  const empty =
    params.page > 1 ? (
      <EmptyState title="Trang này không còn đăng ký" action={<Button onClick={() => setParam('page', 1)}>Về trang đầu</Button>} />
    ) : (
      <EmptyState title={hasFilter ? 'Không có đăng ký phù hợp' : 'Chưa có đăng ký học thử'}>{hasFilter ? 'Thử đổi từ khóa hoặc trạng thái.' : 'Đăng ký gửi từ trang liên hệ sẽ hiện ở đây.'}</EmptyState>
    );

  return (
    <>
      <PageHeader title="Đăng ký học thử">
        <Button variant="primary" icon={Plus} onClick={() => setOpen({ dialog: 'form' })}>
          Thêm đăng ký
        </Button>
      </PageHeader>
      <QuickViews label="Xem theo trạng thái" current={params.status} views={VIEWS.map((view) => (view.id === 'new' ? { ...view, count: newCount } : view))} />
      <FilterBar label="Lọc đăng ký học thử">
        <SearchField label="Tìm kiếm" placeholder="Tên phụ huynh, học sinh, điện thoại" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Sắp xếp" options={SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={empty}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              caption="Danh sách đăng ký học thử"
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'parent',
                  header: 'Phụ huynh',
                  render: ({ parentName, phone, note }) => (
                    <>
                      <strong>{parentName}</strong>
                      <div>
                        <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} aria-label={`Gọi ${parentName}, ${phone}`}>
                          {phone}
                        </a>
                      </div>
                      {note && <div className={`${formStyles.muted} ${styles.note}`}>{note}</div>}
                    </>
                  ),
                },
                { key: 'student', header: 'Học sinh', render: ({ studentName }) => studentName },
                { key: 'course', lowPriority: true, header: 'Khóa quan tâm', render: ({ course }) => course?.name ?? 'Cần tư vấn' },
                { key: 'status', header: 'Trạng thái', render: ({ status }) => <div><StatusBadge map={CONSULTATION_STATUS} value={status} /></div> },
                { key: 'createdAt', lowPriority: true, header: 'Gửi lúc', render: ({ createdAt }) => formatDateTime(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  header: 'Thao tác',
                  hideHeader: true,
                  nowrap: true,
                  render: (row) => <ConsultationActions request={row} onOpen={(name, target) => setOpen({ dialog: name, target })} />,
                },
              ]}
            />
            <Pagination meta={meta} unit="đăng ký" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {dialog === 'process' && <ConsultationDialog request={target} onClose={close} />}
      {dialog === 'form' && <ConsultationFormDialog request={target} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog
          title="Xóa đăng ký học thử?"
          confirmLabel="Xóa đăng ký"
          remove={() => deleteConsultation(target.id)}
          invalidate={['consultations', 'dashboard']}
          successMessage={`Đã xóa đăng ký học thử của ${target.parentName}.`}
          onDeleted={stepBackIfEmpty}
          onClose={close}
        >
          <p>
            Đăng ký của phụ huynh <strong>{target.parentName}</strong> cho học sinh <strong>{target.studentName}</strong> sẽ bị xóa hẳn, không khôi phục được.
          </p>
        </DeleteDialog>
      )}
    </>
  );
}
