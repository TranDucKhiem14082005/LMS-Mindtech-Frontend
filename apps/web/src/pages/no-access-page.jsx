import { useEffect } from 'react';
import { Lock } from 'lucide-react';
import { ButtonLink } from '../components/button.jsx';
import { EmptyState } from '../components/states.jsx';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';
import { ROLE_LABELS } from '../utils/labels.js';
import { homeOf } from '../utils/role-paths.js';

export function NoAccessPage() {
  const { user } = useAuth();
  useEffect(() => {
    document.title = 'Không có quyền | MindTech LMS';
  }, []);
  return (
    <main>
      <h1 className="sr-only">Không có quyền truy cập</h1>
      <EmptyState
        icon={Lock}
        title="Bạn không có quyền vào trang này"
        action={
          <ButtonLink variant="primary" to={homeOf(user.role)}>
            Về trang chính
          </ButtonLink>
        }
      >
        Bạn đang đăng nhập với vai trò {ROLE_LABELS[user.role]}.
      </EmptyState>
    </main>
  );
}
