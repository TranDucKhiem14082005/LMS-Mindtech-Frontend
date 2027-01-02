import { useState } from 'react';
import { language } from '../../../i18n/i18n.js';
import { useAuth } from '../../auth/hooks/auth-provider.jsx';
import { updateSettings } from '../api/account-api.js';
import { applyAppearance, markPending, readAppearance, saveLanguage } from '../appearance.js';

// Đã đăng nhập thì lưu vào tài khoản; chưa đăng nhập hoặc mất mạng thì giữ trên thiết bị rồi lưu sau.
export function useDisplay() {
  const { user, setSettings } = useAuth();
  const [isBusy, setIsBusy] = useState(false);

  const save = async (field, value) => {
    if (!user) return markPending(field);
    try {
      return await updateSettings({ [field]: value });
    } catch {
      return markPending(field);
    }
  };

  const toggleTheme = async () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyAppearance({ ...readAppearance(), theme });
    const settings = await save('theme', theme);
    if (settings) setSettings(settings);
  };

  const changeLanguage = async (next) => {
    if (next === language) return;
    setIsBusy(true);
    await save('language', next);
    saveLanguage(next);
    setIsBusy(false);
  };

  return { toggleTheme, changeLanguage, isBusy };
}
