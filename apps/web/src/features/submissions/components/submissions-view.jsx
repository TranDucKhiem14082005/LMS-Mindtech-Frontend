import { useState } from 'react';
import { PencilLine } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import { Pagination } from '../../../components/pagination.jsx';
import { QuickViews } from '../../../components/quick-views.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListParams } from '../../../hooks/use-list-params.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { formatDateTime } from '../../../utils/format.js';
import cardStyles from '../../grading/components/grading.module.css';
import { listSubmissions } from '../api/submissions-api.js';
import { ReviewDialog } from './review-dialog.jsx';
import { SubmissionBadge } from './submission-badge.jsx';

function describeAnswers(answers) {
  const textCount = answers.filter(({ text }) => text).length;
  const fileCount = answers.reduce((sum, { files }) => sum + files.length, 0);
  return [textCount > 0 && `${textCount} câu trả lời`, fileCount > 0 && `${fileCount} tệp`].filter(Boolean).join(', ');
}

function SubmissionCard({ submission, onReview }) {
  const { student, lesson, reviewedAt, reviewedBy, answers, comment } = submission;
  const action = reviewedAt ? 'Xem lại' : 'Xem và đánh giá';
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
          {reviewedAt ? `${reviewedBy?.fullName ?? 'Giáo viên'} đánh giá ${formatDateTime(reviewedAt)}` : `Nộp ${formatDateTime(submission.submittedAt)}`}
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
      <EmptyState title="Trang này không còn bài" action={<Button onClick={() => setParam('page', 1)}>Về trang đầu</Button>} />
    ) : params.q || params.classId ? (
      <EmptyState title="Không có bài phù hợp">Thử đổi từ khóa hoặc lớp.</EmptyState>
    ) : (
      <EmptyState title={isPending ? 'Không còn sản phẩm nào chờ đánh giá' : 'Chưa đánh giá sản phẩm nào'}>
        {isPending ? 'Khi học sinh nộp sản phẩm của bài học, bài sẽ hiện ở đây.' : 'Sản phẩm đã đánh giá sẽ hiện ở đây để xem hoặc sửa đánh giá.'}
      </EmptyState>
    );
  return (
    <>
      <QuickViews
        label="Xem theo trạng thái"
        current={params.status}
        views={[
          { id: 'pending', text: 'Chờ đánh giá', count: pendingCount, params: { status: '' } },
          { id: 'reviewed', text: 'Đã đánh giá', params: { status: 'reviewed' } },
        ]}
      />
      <FilterBar label="Lọc sản phẩm">
        <SearchField label="Tìm kiếm" placeholder="Tên học sinh, tên bài" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Lớp" allLabel="Mọi lớp" options={classes.map(({ id, name, course }) => [id, `${name} - ${course.name}`])} value={params.classId} onChange={(value) => setParam('classId', value)} />
      </FilterBar>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={empty}>
        {({ data, meta }) => (
          <>
            <ul className={cardStyles.list} aria-busy={query.isPlaceholderData}>
              {data.map((submission, index) => (
                <SubmissionCard key={submission.id} submission={submission} onReview={() => setQueue(isPending ? data.slice(index) : [submission])} />
              ))}
            </ul>
            <Pagination meta={meta} unit="bài" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {queue.length > 0 && <ReviewDialog key={queue[0].id} submission={queue[0]} remaining={queue.length - 1} onNext={() => setQueue(queue.slice(1))} onClose={() => setQueue([])} />}
    </>
  );
}
