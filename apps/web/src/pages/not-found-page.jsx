import { useEffect } from 'react';
import { SearchX } from 'lucide-react';
import { ButtonLink } from '../components/button.jsx';
import { EmptyState } from '../components/states.jsx';

export function NotFoundPage({ standalone = false }) {
  const Wrapper = standalone ? 'main' : 'div';
  useEffect(() => {
    document.title = 'Không tìm thấy trang | MindTech LMS';
  }, []);
  return (
    <Wrapper>
      <h1 className="sr-only">Không tìm thấy trang</h1>
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy trang"
        action={
          <ButtonLink variant="primary" to="/">
            Về trang chính
          </ButtonLink>
        }
      >
        Đường dẫn không đúng hoặc trang không còn nữa.
      </EmptyState>
    </Wrapper>
  );
}
