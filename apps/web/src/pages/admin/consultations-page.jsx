import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { StatusBadge } from '../../components/badge.jsx';
import { Button, IconButton } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { deleteConsultation, listConsultations } from '../../features/consultations/api/consultations-api.js';
import { ConsultationDialog } from '../../features/consultations/components/consultation-dialog.jsx';
import { ConsultationFormDialog } from '../../features/consultations/components/consultation-form-dialog.jsx';
import { useListParams } from '../../hooks/use-list-params.js';
import { useListQuery } from '../../hooks/use-list-query.js';
import { formatDateTime } from '../../utils/format.js';
import { CONSULTATION_STATUS, toOptions } from '../../utils/labels.js';

const SORTS = [
  ['-createdAt', 'Mới gửi trước'],
  ['createdAt', 'Cũ trước'],
];

export function ConsultationsPage() {
  const { params, setParam } = useListParams({ q: '', status: '', sort: '-createdAt' });
  const query = useListQuery(['consultations'], params, listConsultations);
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  const stepBackIfEmpty = () => query.data?.data.length === 1 && params.page > 1 && setParam('page', params.page - 1);
  const hasFilter = Boolean(params.q || params.status);

  return (
    <>
      <PageHeader title="Đăng ký học thử">
        <Button variant="primary" icon={Plus} onClick={() => setOpen({ dialog: 'form' })}>
          Thêm đăng ký
        </Button>
      </PageHeader>
      <FilterBar label="Lọc đăng ký học thử">
        <SearchField label="Tìm kiếm" placeholder="Tên phụ huynh, học sinh, điện thoại" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Trạng thái" allLabel="Mọi trạng thái" options={toOptions(CONSULTATION_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        <FilterSelect label="Sắp xếp" options={SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={<EmptyState title={hasFilter ? 'Không có đăng ký phù hợp' : 'Chưa có đăng ký học thử'}>{hasFilter ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Đăng ký gửi từ trang liên hệ sẽ hiện ở đây.'}</EmptyState>}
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
                  render: ({ parentName, phone }) => (
                    <>
                      <strong>{parentName}</strong>
                      <div className={formStyles.muted}>{phone}</div>
                    </>
                  ),
                },
                { key: 'student', header: 'Học sinh', render: ({ studentName }) => studentName },
                { key: 'course', lowPriority: true, header: 'Khóa quan tâm', render: ({ course }) => course?.name ?? 'Cần tư vấn' },
                { key: 'status', header: 'Trạng thái', render: ({ status }) => <StatusBadge map={CONSULTATION_STATUS} value={status} /> },
                { key: 'createdAt', lowPriority: true, header: 'Gửi lúc', nowrap: true, render: ({ createdAt }) => formatDateTime(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  header: 'Thao tác',
                  nowrap: true,
                  render: (row) => (
                    <div className={formStyles.inline}>
                      <Button onClick={() => setOpen({ dialog: 'process', target: row })} aria-label={`Xử lý: ${row.parentName}`}>
                        Xử lý
                      </Button>
                      <span>
                        <IconButton icon={Pencil} label={`Sửa: ${row.parentName}`} onClick={() => setOpen({ dialog: 'form', target: row })} />{' '}
                        <IconButton icon={Trash2} label={`Xóa: ${row.parentName}`} onClick={() => setOpen({ dialog: 'delete', target: row })} />
                      </span>
                    </div>
                  ),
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
          invalidate={['consultations']}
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
