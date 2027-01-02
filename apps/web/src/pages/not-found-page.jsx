import { useEffect } from 'react';
import { SearchX } from 'lucide-react';
import { ButtonLink } from '../components/button.jsx';
import { EmptyState } from '../components/states.jsx';
import { t } from '../i18n/i18n.js';

export function NotFoundPage({ standalone = false }) {
  const Wrapper = standalone ? 'main' : 'div';
  useEffect(() => {
    document.title = t('Không tìm thấy trang | MindTech LMS');
  }, []);
  return (
    <Wrapper>
      <h1 className="sr-only">{t('Không tìm thấy trang')}</h1>
      <EmptyState
        icon={SearchX}
        title={t('Không tìm thấy trang')}
        action={
          <ButtonLink variant="primary" to="/">
            {t('Về trang chính')}
          </ButtonLink>
        }
      >
        {t('Đường dẫn không đúng hoặc trang không còn nữa.')}
      </EmptyState>
    </Wrapper>
  );
}
