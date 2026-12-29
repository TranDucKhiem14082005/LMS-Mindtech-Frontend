import { Button } from '../components/button.jsx';
import { EmptyState } from '../components/states.jsx';

export function RouteError() {
  return (
    <main>
      <EmptyState title="Trang gặp sự cố" action={<Button variant="primary" onClick={() => window.location.reload()}>Tải lại trang</Button>}>
        Vui lòng tải lại. Nếu vẫn lỗi, hãy báo cho trung tâm.
      </EmptyState>
    </main>
  );
}
