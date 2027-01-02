import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/page-header.jsx';
import { TabNav } from '../components/tabs.jsx';
import { listEssays } from '../features/grading/api/grading-api.js';
import { EssaysView } from '../features/grading/components/grading-view.jsx';
import { listSubmissions } from '../features/submissions/api/submissions-api.js';
import { SubmissionsView } from '../features/submissions/components/submissions-view.jsx';
import { useListQuery } from '../hooks/use-list-query.js';
import { t } from '../i18n/i18n.js';

const PENDING_ONLY = { status: 'pending', pageSize: 1 };

export function GradingTabs({ classes = [] }) {
  const [searchParams] = useSearchParams();
  const current = searchParams.get('tab') === 'products' ? 'products' : 'essays';
  const essayCount = useListQuery(['essays', 'count'], PENDING_ONLY, listEssays).data?.meta.total;
  const productCount = useListQuery(['submissions', 'count'], PENDING_ONLY, listSubmissions).data?.meta.total;
  const [View, pendingCount] = current === 'products' ? [SubmissionsView, productCount] : [EssaysView, essayCount];
  return (
    <>
      <PageHeader title={t('Chấm bài')} lead={t('Chấm câu tự luận và đánh giá sản phẩm học sinh nộp. Các dạng câu khác được chấm tự động.')} />
      <TabNav
        label={t('Loại bài cần chấm')}
        current={current}
        tabs={[
          { id: 'essays', text: t('Câu tự luận'), count: essayCount || undefined },
          { id: 'products', text: t('Sản phẩm'), count: productCount || undefined },
        ]}
      />
      <View classes={classes} pendingCount={pendingCount} />
    </>
  );
}
