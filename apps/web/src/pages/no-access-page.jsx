import { useEffect } from 'react';
import { Lock } from 'lucide-react';
import { ButtonLink } from '../components/button.jsx';
import { EmptyState } from '../components/states.jsx';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';
import { t } from '../i18n/i18n.js';
import { ROLE_LABELS } from '../utils/labels.js';
import { homeOf } from '../utils/role-paths.js';

export function NoAccessPage() {
  const { user } = useAuth();
  useEffect(() => {
    document.title = t('Không có quyền | MindTech LMS');
  }, []);
  return (
    <main>
      <h1 className="sr-only">{t('Không có quyền truy cập')}</h1>
      <EmptyState
        icon={Lock}
        title={t('Bạn không có quyền vào trang này')}
        action={
          <ButtonLink variant="primary" to={homeOf(user.role)}>
            {t('Về trang chính')}
          </ButtonLink>
        }
      >
        {t('Bạn đang đăng nhập với vai trò {role}.', { role: ROLE_LABELS[user.role] })}
      </EmptyState>
    </main>
  );
}
