import { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { TextareaField, TextField } from '../../../components/fields.jsx';
import { EmptyState } from '../../../components/states.jsx';
import { formatSessions } from '../../../utils/format.js';
import { newModule } from '../curriculum-form.js';
import styles from './curriculum-fields.module.css';
import { FieldRow, FormPanel } from './form-panel.jsx';

function ModuleFields({ item, isOpen, onToggle, onChange, onRemove, errorOf }) {
  const bind = (key) => ({ value: item[key], error: errorOf(key), onChange: (event) => onChange({ ...item, [key]: event.target.value }) });
  const title = item.title.trim() || 'Nhóm buổi chưa có tên';
  return (
    <li className={styles.module}>
      <button type="button" className={styles.toggle} aria-expanded={isOpen} onClick={onToggle}>
        <span className={styles.sessions}>{formatSessions(item) || 'Chưa chọn buổi'}</span>
        <strong className={styles.name}>{title}</strong>
        <ChevronDown size={22} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className={styles.body}>
          <FieldRow>
            <TextField label="Từ buổi" type="number" min={1} max={200} required {...bind('fromSession')} />
            <TextField label="Đến buổi" type="number" min={1} max={200} required {...bind('toSession')} />
          </FieldRow>
          <TextField label="Tên nhóm buổi" required maxLength={200} {...bind('title')} />
          <TextareaField label="Nội dung" rows={3} maxLength={2000} {...bind('content')} />
          <TextareaField label="Đầu ra" rows={2} maxLength={2000} {...bind('output')} />
          <div>
            <Button icon={Trash2} onClick={onRemove} aria-label={`Bỏ nhóm buổi: ${title}`}>
              Bỏ nhóm buổi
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
      <FormPanel title="Khung chương trình" description="Hiện ở trang giới thiệu và phần giới thiệu khóa học của học sinh.">
        <FieldRow>
          <TextField label="Số buổi" type="number" min={1} max={200} error={errors.sessionCount} {...bind('sessionCount')} />
          <TextField label="Số phút mỗi buổi" type="number" min={1} max={600} error={errors.sessionMinutes} {...bind('sessionMinutes')} />
        </FieldRow>
        <TextareaField label="Chuẩn đầu ra cuối khóa" hint="Mỗi dòng là một chuẩn đầu ra" rows={8} error={errors.outcomes} {...bind('outcomes')} />
        <TextareaField label="Nền tảng chính" hint="Học sinh có được gì sau khóa học" rows={2} maxLength={2000} error={errors.foundation} {...bind('foundation')} />
        <TextareaField label="Gợi ý học tiếp" rows={2} maxLength={2000} error={errors.nextSteps} {...bind('nextSteps')} />
      </FormPanel>
      <FormPanel title="Nội dung theo nhóm buổi" description="Tự xếp theo số buổi khi lưu. Sửa ở đây không đổi các bài trong tab Lộ trình.">
        {modules.length === 0 ? (
          <EmptyState title="Chưa có nhóm buổi" />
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
            Thêm nhóm buổi
          </Button>
        </div>
      </FormPanel>
    </>
  );
}
