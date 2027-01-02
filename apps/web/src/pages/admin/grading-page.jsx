import { searchClasses } from '../../features/classes/api/classes-api.js';
import { GradingTabs } from '../grading-tabs.jsx';
import { useListQuery } from '../../hooks/use-list-query.js';

const ALL_CLASSES = { pageSize: 100 };

export function GradingPage() {
  return <GradingTabs classes={useListQuery(['classes', 'options'], ALL_CLASSES, searchClasses).data?.data} />;
}
