import { useState } from 'react';
import { StatusBadge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { DataTable } from '../../components/data-table.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Pagination } from '../../components/pagination.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { listConsultations } from '../../features/consultations/api/consultations-api.js';
import { ConsultationDialog } from '../../features/consultations/components/consultation-dialog.jsx';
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
  const [selected, setSelected] = useState(null);
  const hasFilter = Boolean(params.q || params.status);

  return (
    <>
      <PageHeader title="Đăng ký học thử" />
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
                    <Button onClick={() => setSelected(row)} aria-label={`Xử lý: ${row.parentName}`}>
                      Xử lý
                    </Button>
                  ),
                },
              ]}
            />
            <Pagination meta={meta} unit="đăng ký" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {selected && <ConsultationDialog request={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
