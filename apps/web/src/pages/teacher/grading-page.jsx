import { useDashboard } from '../../features/dashboard/hooks/use-dashboard.js';
import { GradingView } from '../../features/grading/components/grading-view.jsx';

export function GradingPage() {
  return <GradingView classes={useDashboard().data?.classes} />;
}
