import { useState } from 'react';
import { ALargeSmall, KeyRound, LogOut, Monitor, Moon, Sun } from 'lucide-react';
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
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { NOTIFICATION_TYPES } from '../../features/notifications/describe-notification.js';
import { useApiMutation } from '../../hooks/use-api-mutation.js';

const THEMES = [
  { value: 'light', label: 'Sáng', icon: Sun },
  { value: 'dark', label: 'Tối', icon: Moon },
  { value: 'system', label: 'Theo thiết bị', icon: Monitor },
];
const TEXT_SIZES = [
  { value: 'normal', label: 'Vừa', icon: ALargeSmall },
  { value: 'large', label: 'Lớn', icon: ALargeSmall },
  { value: 'extra_large', label: 'Rất lớn', icon: ALargeSmall },
];

function LogoutOthersDialog({ onClose }) {
  const mutation = useApiMutation(logoutOthers, {
    toastError: false,
    successMessage: ({ count }) => (count ? `Đã đăng xuất ${count} thiết bị khác.` : 'Không có thiết bị nào khác đang đăng nhập.'),
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog title="Đăng xuất thiết bị khác?" confirmLabel="Đăng xuất thiết bị khác" busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>Mọi thiết bị khác đang dùng tài khoản này phải đăng nhập lại. Thiết bị này vẫn giữ nguyên.</p>
    </ConfirmDialog>
  );
}

export function SettingsPage() {
  const { user, setSettings } = useAuth();
  const [settings, setLocal] = useState({ ...DEFAULT_SETTINGS, ...user.settings });
  const [dialog, setDialog] = useState(null);
  const mutation = useApiMutation(({ change }) => updateSettings(change), { successMessage: 'Đã lưu cài đặt.', onSuccess: setSettings });

  const show = (next) => {
    setLocal(next);
    applyAppearance(next);
  };
  const save = (change) => {
    show({ ...settings, ...change });
    mutation.mutate({ change }, { onError: () => show(settings) });
  };
  const muted = settings.mutedNotifications;
  const types = NOTIFICATION_TYPES[user.role];

  return (
    <>
      <PageHeader title="Cài đặt" lead="Thay đổi được lưu ngay và áp dụng trên mọi thiết bị của bạn." />
      <Section title="Giao diện">
        <div className={`${formStyles.form} ${formStyles.narrow}`}>
          <ChoiceCards legend="Màu nền" options={THEMES} value={settings.theme} onChange={(theme) => save({ theme })} />
          <ChoiceCards legend="Cỡ chữ" options={TEXT_SIZES} value={settings.textSize} onChange={(textSize) => save({ textSize })} />
          <CheckboxField label="Giảm chuyển động" hint="Tắt hiệu ứng trượt và mờ dần" checked={settings.reduceMotion} onChange={(event) => save({ reduceMotion: event.target.checked })} />
        </div>
      </Section>
      {types && (
        <Section title="Nhận thông báo">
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
      <Section title="Bảo mật">
        <div className={formStyles.actions}>
          <Button icon={KeyRound} onClick={() => setDialog('password')}>
            Đổi mật khẩu
          </Button>
          <Button icon={LogOut} onClick={() => setDialog('logout')}>
            Đăng xuất thiết bị khác
          </Button>
        </div>
      </Section>
      {dialog === 'password' && <PasswordDialog onClose={() => setDialog(null)} />}
      {dialog === 'logout' && <LogoutOthersDialog onClose={() => setDialog(null)} />}
    </>
  );
}
