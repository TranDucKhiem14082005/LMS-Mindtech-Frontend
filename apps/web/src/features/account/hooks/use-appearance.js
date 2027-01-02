import { useEffect } from 'react';
import { language } from '../../../i18n/i18n.js';
import { useAuth } from '../../auth/hooks/auth-provider.jsx';
import { updateSettings } from '../api/account-api.js';
import { applyAppearance, markPending, readAppearance, saveLanguage, takePending, watchSystemTheme } from '../appearance.js';

export function AppearanceSync() {
  const { user, setSettings } = useAuth();
  const settings = user?.settings;

  useEffect(() => {
    const chosen = settings && takePending();
    const current = settings ? { ...settings, ...chosen } : readAppearance();
    const apply = () => applyAppearance(current);
    apply();
    if (chosen) updateSettings(chosen).then(setSettings, () => Object.keys(chosen).forEach(markPending));
    else if (settings?.language && settings.language !== language) saveLanguage(settings.language);
    return watchSystemTheme(apply);
  }, [settings, setSettings]);

  return null;
}
