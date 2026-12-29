import { useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import pickerStyles from '../../../components/entity-picker.module.css';
import { FieldError, TextField } from '../../../components/fields.jsx';
import { QueryView } from '../../../components/states.jsx';
import { useDebouncedValue } from '../../../hooks/use-debounced-value.js';
import { identityOf } from '../../../utils/labels.js';
import { listUsers } from '../../users/api/users-api.js';
import styles from './teacher-picker.module.css';

export function TeacherPicker({ value, onChange, error }) {
  const id = useId();
  const [text, setText] = useState('');
  const q = useDebouncedValue(text.trim());
  const query = useQuery({
    queryKey: ['users', 'teacher', 'picker', q],
    queryFn: ({ signal }) => listUsers({ q, pageSize: 20, role: 'teacher', status: 'active' }, signal),
    placeholderData: (previous) => previous,
  });
  const selected = new Set(value.map((teacher) => teacher.id));
  const toggle = (teacher) => onChange(selected.has(teacher.id) ? value.filter((item) => item.id !== teacher.id) : [...value, teacher]);

  return (
    <fieldset className={pickerStyles.picker} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={pickerStyles.legend}>Giáo viên dạy lớp</legend>
      {value.length > 0 ? (
        <ul className={styles.chips} aria-label="Giáo viên đã chọn">
          {value.map((teacher) => (
            <li key={teacher.id} className={styles.chip}>
              {teacher.fullName}
              <button type="button" className={styles.remove} aria-label={`Bỏ ${teacher.fullName}`} onClick={() => toggle(teacher)}>
                <X size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={pickerStyles.note}>Chưa chọn ai. Lớp cần giáo viên để mở bài cho học sinh.</p>
      )}
      <TextField
        type="search"
        label="Tìm giáo viên"
        placeholder="Tên, email, tên tài khoản"
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
      />
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<p className={pickerStyles.note}>Không tìm thấy giáo viên đang hoạt động.</p>}>
        {({ data, meta }) => (
          <>
            <div className={`${pickerStyles.list} ${styles.list}`}>
              {data.map((teacher) => (
                <label key={teacher.id} className={pickerStyles.option}>
                  <input type="checkbox" checked={selected.has(teacher.id)} onChange={() => toggle(teacher)} />
                  <span>
                    <span className={pickerStyles.title}>{teacher.fullName}</span>
                    <span className={pickerStyles.detail}>{identityOf(teacher)}</span>
                  </span>
                </label>
              ))}
            </div>
            {meta.total > data.length && (
              <p className={pickerStyles.note}>
                Hiển thị {data.length}/{meta.total}. Tìm theo tên để thu hẹp.
              </p>
            )}
          </>
        )}
      </QueryView>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
