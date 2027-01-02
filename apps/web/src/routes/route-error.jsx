import { Button } from '../components/button.jsx';
import { EmptyState } from '../components/states.jsx';
import { t } from '../i18n/i18n.js';

export function RouteError() {
  return (
    <main>
      <EmptyState title={t('Trang gặp sự cố')} action={<Button variant="primary" onClick={() => window.location.reload()}>{t('Tải lại trang')}</Button>}>
        {t('Vui lòng tải lại. Nếu vẫn lỗi, hãy báo cho trung tâm.')}
      </EmptyState>
    </main>
  );
}
