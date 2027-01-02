import { searchClasses } from '../../features/classes/api/classes-api.js';
import { GradingView } from '../../features/grading/components/grading-view.jsx';
import { useListQuery } from '../../hooks/use-list-query.js';

const ALL_CLASSES = { pageSize: 100 };

export function GradingPage() {
  return <GradingView classes={useListQuery(['classes', 'options'], ALL_CLASSES, searchClasses).data?.data} />;
}
