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
import { rich, t } from '../../i18n/i18n.js';
import { formatDateTime } from '../../utils/format.js';
import { CONSULTATION_STATUS } from '../../utils/labels.js';
import styles from './consultations-page.module.css';

const SORTS = [
  ['-createdAt', t('Mới gửi trước')],
  ['createdAt', t('Cũ trước')],
];
const VIEWS = [
  { id: '', text: t('Tất cả'), params: { status: '' } },
  { id: 'new', text: t('Chờ gọi'), params: { status: 'new' } },
  { id: 'contacted', text: t('Đã liên hệ'), params: { status: 'contacted' } },
  { id: 'closed', text: t('Đã xong'), params: { status: 'closed' } },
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
      <Button loading={mark.isPending} onClick={() => onOpen('process', request)} aria-label={t('Xử lý: {parentName}', { parentName })}>
        {t('Xử lý')}
      </Button>
      <ActionMenu
        label={t('Thao tác khác: {parentName}', { parentName })}
        items={[
          status === 'new' && { label: t('Đánh dấu đã liên hệ'), icon: PhoneCall, onSelect: () => mark.mutate('contacted') },
          status !== 'closed' && { label: t('Đánh dấu đã xong'), icon: CircleCheck, onSelect: () => mark.mutate('closed') },
          { label: t('Sửa thông tin'), icon: Pencil, onSelect: () => onOpen('form', request) },
          { label: t('Xóa đăng ký', { context: 'trial' }), icon: Trash2, danger: true, onSelect: () => onOpen('delete', request) },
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
      <EmptyState title={t('Trang này không còn đăng ký', { context: 'trial' })} action={<Button onClick={() => setParam('page', 1)}>{t('Về trang đầu')}</Button>} />
    ) : (
      <EmptyState title={hasFilter ? t('Không có đăng ký phù hợp', { context: 'trial' }) : t('Chưa có đăng ký học thử')}>{hasFilter ? t('Thử đổi từ khóa hoặc trạng thái.') : t('Đăng ký gửi từ trang liên hệ sẽ hiện ở đây.')}</EmptyState>
    );

  return (
    <>
      <PageHeader title={t('Đăng ký học thử')}>
        <Button variant="primary" icon={Plus} onClick={() => setOpen({ dialog: 'form' })}>
          {t('Thêm đăng ký')}
        </Button>
      </PageHeader>
      <QuickViews label={t('Xem theo trạng thái')} current={params.status} views={VIEWS.map((view) => (view.id === 'new' ? { ...view, count: newCount } : view))} />
      <FilterBar label={t('Lọc đăng ký học thử')}>
        <SearchField label={t('Tìm kiếm')} placeholder={t('Tên phụ huynh, học sinh, điện thoại')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Sắp xếp')} options={SORTS} value={params.sort} onChange={(value) => setParam('sort', value)} />
      </FilterBar>
      <QueryView
        query={query}
        isEmpty={({ data }) => data.length === 0}
        empty={empty}
      >
        {({ data, meta }) => (
          <>
            <DataTable
              caption={t('Danh sách đăng ký học thử')}
              busy={query.isPlaceholderData}
              rows={data}
              rowKey={({ id }) => id}
              columns={[
                {
                  key: 'parent',
                  header: t('Phụ huynh'),
                  render: ({ parentName, phone, note }) => (
                    <>
                      <strong>{parentName}</strong>
                      <div>
                        <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} aria-label={t('Gọi {parentName}, {phone}', { parentName, phone })}>
                          {phone}
                        </a>
                      </div>
                      {note && <div className={`${formStyles.muted} ${styles.note}`}>{note}</div>}
                    </>
                  ),
                },
                { key: 'student', header: t('Học sinh'), render: ({ studentName }) => studentName },
                { key: 'course', lowPriority: true, header: t('Khóa quan tâm'), render: ({ course }) => course?.name ?? t('Cần tư vấn') },
                { key: 'status', header: t('Trạng thái'), render: ({ status }) => <div><StatusBadge map={CONSULTATION_STATUS} value={status} /></div> },
                { key: 'createdAt', lowPriority: true, header: t('Gửi lúc'), render: ({ createdAt }) => formatDateTime(createdAt) },
                {
                  key: 'actions',
                  sticky: true,
                  header: t('Thao tác'),
                  hideHeader: true,
                  nowrap: true,
                  render: (row) => <ConsultationActions request={row} onOpen={(name, target) => setOpen({ dialog: name, target })} />,
                },
              ]}
            />
            <Pagination meta={meta} unit={t('đăng ký', { context: 'trial' })} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {dialog === 'process' && <ConsultationDialog request={target} onClose={close} />}
      {dialog === 'form' && <ConsultationFormDialog request={target} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog
          title={t('Xóa đăng ký học thử?')}
          confirmLabel={t('Xóa đăng ký', { context: 'trial' })}
          remove={() => deleteConsultation(target.id)}
          invalidate={['consultations', 'dashboard']}
          successMessage={t('Đã xóa đăng ký học thử của {parentName}.', { parentName: target.parentName })}
          onDeleted={stepBackIfEmpty}
          onClose={close}
        >
          <p>
            {rich('Đăng ký của phụ huynh {parent} cho học sinh {student} sẽ bị xóa hẳn, không khôi phục được.', { parent: <strong>{target.parentName}</strong>, student: <strong>{target.studentName}</strong> })}
          </p>
        </DeleteDialog>
      )}
    </>
  );
}
