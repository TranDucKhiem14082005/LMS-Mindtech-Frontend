import { useState } from 'react';
import { PencilLine } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import { Pagination } from '../../../components/pagination.jsx';
import { QuickViews } from '../../../components/quick-views.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListParams } from '../../../hooks/use-list-params.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import cardStyles from '../../grading/components/grading.module.css';
import { listSubmissions } from '../api/submissions-api.js';
import { ReviewDialog } from './review-dialog.jsx';
import { SubmissionBadge } from './submission-badge.jsx';

function describeAnswers(answers) {
  const textCount = answers.filter(({ text }) => text).length;
  const fileCount = answers.reduce((sum, { files }) => sum + files.length, 0);
  return [textCount > 0 && t('{textCount} câu trả lời', { textCount }), fileCount > 0 && t('{fileCount} tệp', { fileCount })].filter(Boolean).join(', ');
}

function SubmissionCard({ submission, onReview }) {
  const { student, lesson, reviewedAt, reviewedBy, answers, comment } = submission;
  const action = reviewedAt ? t('Xem lại') : t('Xem và đánh giá');
  return (
    <li className={cardStyles.card}>
      <div className={cardStyles.head}>
        <div>
          <h2 className={cardStyles.name}>{student.fullName}</h2>
          <p className={cardStyles.meta}>{[submission.class?.name, submission.course.name, lesson.title].filter(Boolean).join(' - ')}</p>
        </div>
        <SubmissionBadge submission={submission} />
      </div>
      <p className={cardStyles.prompt}>{describeAnswers(answers)}</p>
      {comment && <p className={cardStyles.excerpt}>{comment}</p>}
      <div className={cardStyles.foot}>
        <p className={cardStyles.meta}>
          {reviewedAt ? t('{name} đánh giá {reviewedAt}', { name: reviewedBy?.fullName ?? t('Giáo viên'), reviewedAt: formatDateTime(reviewedAt) }) : t('Nộp {submittedAt}', { submittedAt: formatDateTime(submission.submittedAt) })}
        </p>
        <Button variant={reviewedAt ? 'secondary' : 'primary'} icon={PencilLine} aria-label={`${action}: ${student.fullName}, ${lesson.title}`} onClick={onReview}>
          {action}
        </Button>
      </div>
    </li>
  );
}

export function SubmissionsView({ classes, pendingCount }) {
  const { params, setParam } = useListParams({ status: 'pending', q: '', classId: '' });
  const query = useListQuery(['submissions', 'list'], params, listSubmissions);
  const [queue, setQueue] = useState([]);
  const isPending = params.status === 'pending';
  const empty =
    params.page > 1 ? (
      <EmptyState title={t('Trang này không còn bài')} action={<Button onClick={() => setParam('page', 1)}>{t('Về trang đầu')}</Button>} />
    ) : params.q || params.classId ? (
      <EmptyState title={t('Không có bài phù hợp')}>{t('Thử đổi từ khóa hoặc lớp.')}</EmptyState>
    ) : (
      <EmptyState title={isPending ? t('Không còn sản phẩm nào chờ đánh giá') : t('Chưa đánh giá sản phẩm nào')}>
        {isPending ? t('Khi học sinh nộp sản phẩm của bài học, bài sẽ hiện ở đây.') : t('Sản phẩm đã đánh giá sẽ hiện ở đây để xem hoặc sửa đánh giá.')}
      </EmptyState>
    );
  return (
    <>
      <QuickViews
        label={t('Xem theo trạng thái')}
        current={params.status}
        views={[
          { id: 'pending', text: t('Chờ đánh giá'), count: pendingCount, params: { status: '' } },
          { id: 'reviewed', text: t('Đã đánh giá'), params: { status: 'reviewed' } },
        ]}
      />
      <FilterBar label={t('Lọc sản phẩm')}>
        <SearchField label={t('Tìm kiếm')} placeholder={t('Tên học sinh, tên bài')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Lớp')} allLabel={t('Mọi lớp')} options={classes.map(({ id, name, course }) => [id, `${name} - ${course.name}`])} value={params.classId} onChange={(value) => setParam('classId', value)} />
      </FilterBar>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={empty}>
        {({ data, meta }) => (
          <>
            <ul className={cardStyles.list} aria-busy={query.isPlaceholderData}>
              {data.map((submission, index) => (
                <SubmissionCard key={submission.id} submission={submission} onReview={() => setQueue(isPending ? data.slice(index) : [submission])} />
              ))}
            </ul>
            <Pagination meta={meta} unit={t('bài', { context: 'submission' })} onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {queue.length > 0 && <ReviewDialog key={queue[0].id} submission={queue[0]} remaining={queue.length - 1} onNext={() => setQueue(queue.slice(1))} onClose={() => setQueue([])} />}
    </>
  );
}
