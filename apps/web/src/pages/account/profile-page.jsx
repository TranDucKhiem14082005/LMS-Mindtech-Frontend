import { useState } from 'react';
import { KeyRound, Trash2 } from 'lucide-react';
import { Alert } from '../../components/alert.jsx';
import { Avatar } from '../../components/avatar.jsx';
import { Button } from '../../components/button.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { TextField } from '../../components/fields.jsx';
import { FileUpload, IMAGE_RULES } from '../../components/file-upload.jsx';
import { Form } from '../../components/form.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { UnsavedGuard } from '../../components/unsaved-dialog.jsx';
import { deleteMyAvatar, updateProfile, uploadMyAvatar } from '../../features/account/api/account-api.js';
import { PasswordDialog } from '../../features/account/components/password-dialog.jsx';
import { useAuth } from '../../features/auth/hooks/auth-provider.jsx';
import { userProblems } from '../../features/users/user-rules.js';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import { useForm } from '../../hooks/use-form.js';
import { useFormErrors } from '../../hooks/use-form-errors.js';
import { t } from '../../i18n/i18n.js';
import { ROLE_LABELS } from '../../utils/labels.js';

const INVALIDATE = ['users', 'user'];
const toValues = ({ fullName, email, phone }) => ({ fullName, email: email ?? '', phone: phone ?? '' });

function ProfileForm({ user, onSaved }) {
  const { values, changes, isDirty, bind, reset } = useForm(toValues(user));
  const mutation = useApiMutation(updateProfile, {
    invalidate: INVALIDATE,
    toastError: false,
    successMessage: t('Đã lưu hồ sơ.'),
    onSuccess: (saved) => {
      reset(toValues(saved));
      return onSaved();
    },
  });
  const errors = useFormErrors(mutation.error, Object.keys(values));
  const submit = () => {
    if (!errors.check(userProblems({ ...values, username: user.username ?? '' }))) return;
    mutation.mutate(Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, value.trim() || null])));
  };
  return (
    <Form onSubmit={submit} errors={errors.fields} narrow>
      <UnsavedGuard isDirty={isDirty} />
      <Alert tone="error">{errors.form}</Alert>
      <TextField label={t('Họ và tên')} required maxLength={120} autoComplete="name" error={errors.fields.fullName} {...bind('fullName')} />
      <div className={formStyles.grid}>
        <TextField label={t('Email')} type="email" autoComplete="email" error={errors.fields.email} {...bind('email')} />
        <TextField label={t('Số điện thoại')} type="tel" autoComplete="tel" error={errors.fields.phone} {...bind('phone')} />
      </div>
      <div className={formStyles.grid}>
        <TextField label={t('Tên tài khoản')} value={user.username ?? t('Chưa có')} disabled readOnly />
        <TextField label={t('Vai trò')} value={ROLE_LABELS[user.role]} disabled readOnly />
      </div>
      <p className={formStyles.muted}>{t('Muốn đổi tên tài khoản hoặc vai trò, hãy liên hệ trung tâm.')}</p>
      <div className={formStyles.actions}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isDirty}>
          {t('Lưu hồ sơ')}
        </Button>
      </div>
    </Form>
  );
}

export function ProfilePage() {
  const { user, refresh } = useAuth();
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  return (
    <>
      <PageHeader title={t('Hồ sơ của tôi')}>
        <Button icon={KeyRound} onClick={() => setDialog('password')}>
          {t('Đổi mật khẩu')}
        </Button>
      </PageHeader>
      <Section title={t('Ảnh đại diện')}>
        <div className={formStyles.avatarRow}>
          <Avatar user={user} large />
          <FileUpload label={t('Tải ảnh lên')} hint={t('jpg, png, webp hoặc gif, tối đa 5 MB')} rules={IMAGE_RULES} upload={uploadMyAvatar} invalidate={INVALIDATE} successMessage={t('Đã cập nhật ảnh đại diện.')} onUploaded={refresh} />
          {user.hasAvatar && (
            <Button variant="ghost" icon={Trash2} onClick={() => setDialog('avatar')}>
              {t('Xóa ảnh')}
            </Button>
          )}
        </div>
      </Section>
      <Section title={t('Thông tin cá nhân')}>
        <ProfileForm user={user} onSaved={refresh} />
      </Section>
      {dialog === 'password' && <PasswordDialog onClose={close} />}
      {dialog === 'avatar' && (
        <DeleteDialog title={t('Xóa ảnh đại diện?')} confirmLabel={t('Xóa ảnh')} remove={deleteMyAvatar} invalidate={INVALIDATE} successMessage={t('Đã xóa ảnh đại diện.')} onDeleted={refresh} onClose={close}>
          <p>{t('Hệ thống sẽ hiện chữ cái đầu của tên thay cho ảnh.')}</p>
        </DeleteDialog>
      )}
    </>
  );
}
