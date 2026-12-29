import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';
import { Button } from './button.jsx';
import { useToast } from './toast.jsx';

export function LogoutButton({ className }) {
  const { logout } = useAuth();
  const toast = useToast();
  const [isBusy, setIsBusy] = useState(false);

  const handleClick = async () => {
    setIsBusy(true);
    try {
      await logout();
    } catch (error) {
      toast.error(error.message);
      setIsBusy(false);
    }
  };

  return (
    <Button variant="ghost" icon={LogOut} className={className} loading={isBusy} onClick={handleClick}>
      <span>Đăng xuất</span>
    </Button>
  );
}
