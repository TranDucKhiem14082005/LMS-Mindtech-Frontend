import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { GradingTabs } from '../grading-tabs.jsx';

export function GradingPage() {
  return <GradingTabs classes={useDashboard().data?.classes} />;
}
