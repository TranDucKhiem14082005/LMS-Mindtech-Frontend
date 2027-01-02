import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { SelectField, TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import formStyles from '../../../components/form.module.css';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { t } from '../../../i18n/i18n.js';
import { ROLE_LABELS, toOptions } from '../../../utils/labels.js';
import { passwordProblem, userProblems } from '../user-rules.js';

const FIELDS = ['fullName', 'email', 'username', 'password', 'role', 'phone'];
const toValues = (user) => ({
  fullName: user?.fullName ?? '',
  email: user?.email ?? '',
  username: user?.username ?? '',
  phone: user?.phone ?? '',
  role: user?.role ?? 'student',
  ...(user ? {} : { password: '' }),
});

export function UserForm({ user, mutation }) {
  const isNew = !user;
  const { values, changes, isDirty, bind, reset } = useForm(toValues(user));
  const errors = useFormErrors(mutation.error, FIELDS);

  const submit = () => {
    if (!errors.check({ ...userProblems(values), password: isNew && passwordProblem(values.password) })) return;
    const entries = Object.entries(isNew ? values : changes).map(([key, value]) => [key, key === 'password' ? value : value.trim()]);
    const body = Object.fromEntries(isNew ? entries.filter(([, value]) => value) : entries.map(([key, value]) => [key, value || null]));
    mutation.mutate(body, { onSuccess: (saved) => !isNew && reset(toValues(saved)) });
  };

  return (
    <Form onSubmit={submit} errors={errors.fields} narrow>
      <Alert tone="error">{errors.form}</Alert>
      <TextField label={t('Họ và tên')} required maxLength={200} error={errors.fields.fullName} {...bind('fullName')} />
      <div className={formStyles.grid}>
        <TextField label={t('Email')} type="email" hint={t('Cần có email hoặc tên tài khoản')} autoComplete="off" error={errors.fields.email} {...bind('email')} />
        <TextField label={t('Tên tài khoản')} hint={t('Chữ không dấu, số, . _ -')} autoComplete="off" autoCapitalize="none" spellCheck={false} error={errors.fields.username} {...bind('username')} />
        <SelectField
          label={t('Vai trò')}
          required
          hint={!isNew && values.role !== user.role ? t('Đổi vai trò sẽ đăng xuất người này khỏi mọi thiết bị') : undefined}
          options={toOptions(ROLE_LABELS).reverse()}
          error={errors.fields.role}
          {...bind('role')}
        />
        <TextField label={t('Số điện thoại')} type="tel" autoComplete="off" error={errors.fields.phone} {...bind('phone')} />
      </div>
      {isNew && <TextField label={t('Mật khẩu ban đầu')} hint={t('Ít nhất 8 ký tự')} required autoComplete="new-password" spellCheck={false} error={errors.fields.password} {...bind('password')} />}
      <div className={formStyles.actions}>
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={!isNew && !isDirty}>
          {isNew ? t('Tạo tài khoản') : t('Lưu thay đổi')}
        </Button>
      </div>
    </Form>
  );
}
