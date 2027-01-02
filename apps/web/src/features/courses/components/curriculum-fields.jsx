import { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { TextareaField, TextField } from '../../../components/fields.jsx';
import { EmptyState } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { formatSessions } from '../../../utils/format.js';
import { newModule } from '../curriculum-form.js';
import styles from './curriculum-fields.module.css';
import { FieldRow, FormPanel } from './form-panel.jsx';

function ModuleFields({ item, isOpen, onToggle, onChange, onRemove, errorOf }) {
  const bind = (key) => ({ value: item[key], error: errorOf(key), onChange: (event) => onChange({ ...item, [key]: event.target.value }) });
  const title = item.title.trim() || t('Nhóm buổi chưa có tên');
  return (
    <li className={styles.module}>
      <button type="button" className={styles.toggle} aria-expanded={isOpen} onClick={onToggle}>
        <span className={styles.sessions}>{formatSessions(item) || t('Chưa chọn buổi')}</span>
        <strong className={styles.name}>{title}</strong>
        <ChevronDown size={22} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className={styles.body}>
          <FieldRow>
            <TextField label={t('Từ buổi')} type="number" min={1} max={200} required {...bind('fromSession')} />
            <TextField label={t('Đến buổi')} type="number" min={1} max={200} required {...bind('toSession')} />
          </FieldRow>
          <TextField label={t('Tên nhóm buổi')} required maxLength={200} {...bind('title')} />
          <TextareaField label={t('Nội dung')} rows={3} maxLength={2000} {...bind('content')} />
          <TextareaField label={t('Đầu ra')} rows={2} maxLength={2000} {...bind('output')} />
          <div>
            <Button icon={Trash2} onClick={onRemove} aria-label={t('Bỏ nhóm buổi: {title}', { title })}>
              {t('Bỏ nhóm buổi')}
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

export function CurriculumFields({ values, setValue, bind, errors }) {
  const [openIds, setOpenIds] = useState([]);
  const { modules } = values;
  const hasError = ({ id }) => Object.keys(errors).some((key) => key.startsWith(`${id}.`));
  const toggle = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  const add = () => {
    const next = Math.max(0, ...modules.map(({ toSession }) => Number(toSession) || 0)) + 1;
    const item = newModule({ fromSession: next, toSession: next });
    setValue('modules', [...modules, item]);
    setOpenIds((ids) => [...ids, item.id]);
  };

  return (
    <>
      <FormPanel title={t('Khung chương trình')} description={t('Hiện ở trang giới thiệu và phần giới thiệu khóa học của học sinh.')}>
        <FieldRow>
          <TextField label={t('Số buổi')} type="number" min={1} max={200} error={errors.sessionCount} {...bind('sessionCount')} />
          <TextField label={t('Số phút mỗi buổi')} type="number" min={1} max={600} error={errors.sessionMinutes} {...bind('sessionMinutes')} />
        </FieldRow>
        <TextareaField label={t('Chuẩn đầu ra cuối khóa')} hint={t('Mỗi dòng là một chuẩn đầu ra')} rows={8} error={errors.outcomes} {...bind('outcomes')} />
        <TextareaField label={t('Nền tảng chính')} hint={t('Học sinh có được gì sau khóa học')} rows={2} maxLength={2000} error={errors.foundation} {...bind('foundation')} />
        <TextareaField label={t('Gợi ý học tiếp')} rows={2} maxLength={2000} error={errors.nextSteps} {...bind('nextSteps')} />
      </FormPanel>
      <FormPanel title={t('Nội dung theo nhóm buổi')} description={t('Tự xếp theo số buổi khi lưu. Sửa ở đây không đổi các bài trong tab Lộ trình.')}>
        {modules.length === 0 ? (
          <EmptyState title={t('Chưa có nhóm buổi')} />
        ) : (
          <ol className={styles.modules}>
            {modules.map((item) => (
              <ModuleFields
                key={item.id}
                item={item}
                isOpen={openIds.includes(item.id) || hasError(item)}
                onToggle={() => toggle(item.id)}
                onChange={(changed) => setValue('modules', modules.map((other) => (other.id === item.id ? changed : other)))}
                onRemove={() => setValue('modules', modules.filter(({ id }) => id !== item.id))}
                errorOf={(key) => errors[`${item.id}.${key}`]}
              />
            ))}
          </ol>
        )}
        <div>
          <Button icon={Plus} onClick={add}>
            {t('Thêm nhóm buổi')}
          </Button>
        </div>
      </FormPanel>
    </>
  );
}
