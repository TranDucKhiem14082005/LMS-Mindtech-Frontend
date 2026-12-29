import { useEffect } from 'react';
import { useAuth } from '../../auth/hooks/auth-provider.jsx';
import { applyAppearance, readAppearance, watchSystemTheme } from '../appearance.js';

export function AppearanceSync() {
  const { user } = useAuth();
  const settings = user?.settings;

  useEffect(() => {
    const apply = () => applyAppearance(settings ?? readAppearance());
    apply();
    return watchSystemTheme(apply);
  }, [settings]);

  return null;
}
