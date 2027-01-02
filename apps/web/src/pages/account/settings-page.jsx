import { useState } from 'react';
import { ALargeSmall, KeyRound, Languages, LogOut, Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { ChoiceCards } from '../../components/choice-cards.jsx';
import { ConfirmDialog } from '../../components/dialog.jsx';
import { CheckboxField } from '../../components/fields.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { logoutOthers, updateSettings } from '../../features/account/api/account-api.js';
import { applyAppearance, DEFAULT_SETTINGS } from '../../features/account/appearance.js';
import { PasswordDialog } from '../../features/account/components/password-dialog.jsx';
import { useDisplay } from '../../features/account/hooks/use-display.js';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { NOTIFICATION_TYPES } from '../../features/notifications/describe-notification.js';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import { language, t } from '../../i18n/i18n.js';

const THEMES = [
  { value: 'light', label: t('Sáng'), icon: Sun },
  { value: 'dark', label: t('Tối'), icon: Moon },
  { value: 'system', label: t('Theo thiết bị'), icon: Monitor },
];
const LANGUAGES = [
  { value: 'vi', label: 'Tiếng Việt', icon: Languages },
  { value: 'en', label: 'English', icon: Languages },
];
const TEXT_SIZES = [
  { value: 'normal', label: t('Vừa'), icon: ALargeSmall },
  { value: 'large', label: t('Lớn'), icon: ALargeSmall },
  { value: 'extra_large', label: t('Rất lớn'), icon: ALargeSmall },
];

function LogoutOthersDialog({ onClose }) {
  const mutation = useApiMutation(logoutOthers, {
    toastError: false,
    successMessage: ({ count }) => (count ? t('Đã đăng xuất {count} thiết bị khác.', { count }) : t('Không có thiết bị nào khác đang đăng nhập.')),
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog title={t('Đăng xuất thiết bị khác?')} confirmLabel={t('Đăng xuất thiết bị khác')} busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>{t('Mọi thiết bị khác đang dùng tài khoản này phải đăng nhập lại. Thiết bị này vẫn giữ nguyên.')}</p>
    </ConfirmDialog>
  );
}

export function SettingsPage() {
  const { user, setSettings } = useAuth();
  const { changeLanguage } = useDisplay();
  const [draft, setDraft] = useState(null);
  const saved = { ...DEFAULT_SETTINGS, ...user.settings };
  const settings = { ...saved, ...draft };
  const [dialog, setDialog] = useState(null);
  const mutation = useApiMutation(({ change }) => updateSettings(change), { successMessage: t('Đã lưu cài đặt.'), onSuccess: setSettings });

  const save = (change) => {
    setDraft((current) => ({ ...current, ...change }));
    applyAppearance({ ...settings, ...change });
    mutation.mutate({ change }, { onError: () => applyAppearance(saved), onSettled: () => setDraft(null) });
  };
  const muted = settings.mutedNotifications;
  const types = NOTIFICATION_TYPES[user.role];

  return (
    <>
      <PageHeader title={t('Cài đặt')} lead={t('Thay đổi được lưu ngay và áp dụng trên mọi thiết bị của bạn.')} />
      <Section title={t('Giao diện')}>
        <div className={`${formStyles.form} ${formStyles.narrow}`}>
          <ChoiceCards legend={t('Màu nền')} options={THEMES} value={settings.theme} onChange={(theme) => save({ theme })} />
          <ChoiceCards legend={t('Ngôn ngữ')} options={LANGUAGES} value={language} onChange={changeLanguage} />
          <ChoiceCards legend={t('Cỡ chữ')} options={TEXT_SIZES} value={settings.textSize} onChange={(textSize) => save({ textSize })} />
          <CheckboxField label={t('Giảm chuyển động')} hint={t('Tắt hiệu ứng trượt và mờ dần')} checked={settings.reduceMotion} onChange={(event) => save({ reduceMotion: event.target.checked })} />
        </div>
      </Section>
      {types && (
        <Section title={t('Nhận thông báo')}>
          <div className={`${formStyles.form} ${formStyles.narrow}`}>
            {types.map(([type, label]) => (
              <CheckboxField
                key={type}
                label={label}
                checked={!muted.includes(type)}
                onChange={(event) => save({ mutedNotifications: event.target.checked ? muted.filter((item) => item !== type) : [...muted, type] })}
              />
            ))}
          </div>
        </Section>
      )}
      <Section title={t('Bảo mật')}>
        <div className={formStyles.actions}>
          <Button icon={KeyRound} onClick={() => setDialog('password')}>
            {t('Đổi mật khẩu')}
          </Button>
          <Button icon={LogOut} onClick={() => setDialog('logout')}>
            {t('Đăng xuất thiết bị khác')}
          </Button>
        </div>
      </Section>
      {dialog === 'password' && <PasswordDialog onClose={() => setDialog(null)} />}
      {dialog === 'logout' && <LogoutOthersDialog onClose={() => setDialog(null)} />}
    </>
  );
}
