import { useState } from 'react';
import { Clock, PencilLine } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../../components/filter-bar.jsx';
import { PageHeader } from '../../../components/page-header.jsx';
import { Pagination } from '../../../components/pagination.jsx';
import { QuickViews } from '../../../components/quick-views.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useListParams } from '../../../hooks/use-list-params.js';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { formatDateTime } from '../../../utils/format.js';
import { listEssays } from '../api/grading-api.js';
import { GradeDialog } from './grade-dialog.jsx';
import styles from './grading.module.css';

const PENDING_ONLY = { status: 'pending', pageSize: 1 };
const keyOf = ({ attemptId, position }) => `${attemptId} ${position}`;

function EssayCard({ essay, onGrade }) {
  const { student, earnedPoints, points, gradedAt, gradedBy } = essay;
  const isGraded = gradedAt !== null;
  return (
    <li className={styles.card}>
      <div className={styles.head}>
        <div>
          <h2 className={styles.name}>{student.fullName}</h2>
          <p className={styles.meta}>{[essay.class?.name, essay.course.name, essay.lesson.title].filter(Boolean).join(' - ')}</p>
        </div>
        {isGraded ? <Badge tone="success">{`${earnedPoints}/${points} điểm`}</Badge> : <Badge tone="warm" icon={Clock}>Chờ chấm</Badge>}
      </div>
      <p className={styles.prompt}>{essay.prompt}</p>
      <p className={styles.excerpt}>{essay.text}</p>
      <div className={styles.foot}>
        <p className={styles.meta}>
          {isGraded ? `${gradedBy?.fullName ?? 'Giáo viên'} chấm ${formatDateTime(gradedAt)}` : `Nộp ${formatDateTime(essay.submittedAt)}`}
        </p>
        <Button variant={isGraded ? 'secondary' : 'primary'} icon={PencilLine} aria-label={`${isGraded ? 'Chấm lại' : 'Chấm bài'}: ${student.fullName}, ${essay.lesson.title}`} onClick={onGrade}>
          {isGraded ? 'Chấm lại' : 'Chấm bài'}
        </Button>
      </div>
    </li>
  );
}

export function GradingView({ classes = [] }) {
  const { params, setParam } = useListParams({ status: 'pending', q: '', classId: '' });
  const query = useListQuery(['essays', 'list'], params, listEssays);
  const pendingCount = useListQuery(['essays', 'count'], PENDING_ONLY, listEssays).data?.meta.total;
  const [queue, setQueue] = useState([]);
  const isPending = params.status === 'pending';
  const hasFilter = Boolean(params.q || params.classId);
  const empty =
    params.page > 1 ? (
      <EmptyState title="Trang này không còn bài" action={<Button onClick={() => setParam('page', 1)}>Về trang đầu</Button>} />
    ) : hasFilter ? (
      <EmptyState title="Không có bài phù hợp">Thử đổi từ khóa hoặc lớp.</EmptyState>
    ) : (
      <EmptyState title={isPending ? 'Không còn bài nào chờ chấm' : 'Chưa chấm bài nào'}>
        {isPending ? 'Khi học sinh nộp câu tự luận, bài sẽ hiện ở đây.' : 'Bài đã chấm sẽ hiện ở đây để xem hoặc chấm lại.'}
      </EmptyState>
    );

  return (
    <>
      <PageHeader title="Chấm bài" lead="Đọc câu tự luận, cho điểm và nhận xét. Các dạng câu khác được chấm tự động." />
      <QuickViews
        label="Xem theo trạng thái"
        current={params.status}
        views={[
          { id: 'pending', text: 'Chờ chấm', count: pendingCount, params: { status: '' } },
          { id: 'graded', text: 'Đã chấm', params: { status: 'graded' } },
        ]}
      />
      <FilterBar label="Lọc bài tự luận">
        <SearchField label="Tìm kiếm" placeholder="Tên học sinh, tên bài" value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label="Lớp" allLabel="Mọi lớp" options={classes.map(({ id, name, course }) => [id, `${name} - ${course.name}`])} value={params.classId} onChange={(value) => setParam('classId', value)} />
      </FilterBar>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={empty}>
        {({ data, meta }) => (
          <>
            <ul className={styles.list} aria-busy={query.isPlaceholderData}>
              {data.map((essay, index) => (
                <EssayCard key={keyOf(essay)} essay={essay} onGrade={() => setQueue(isPending ? data.slice(index) : [essay])} />
              ))}
            </ul>
            <Pagination meta={meta} unit="bài" onChange={(page) => setParam('page', page)} />
          </>
        )}
      </QueryView>
      {queue.length > 0 && <GradeDialog key={keyOf(queue[0])} essay={queue[0]} remaining={queue.length - 1} onNext={() => setQueue(queue.slice(1))} onClose={() => setQueue([])} />}
    </>
  );
}
