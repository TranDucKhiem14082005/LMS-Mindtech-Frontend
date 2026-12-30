import { X } from 'lucide-react';
import { IconButton } from '../../../components/button.jsx';
import { FieldError, SelectField } from '../../../components/fields.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { QueryView } from '../../../components/states.jsx';
import { isOnLanding } from '../../courses/course-groups.js';
import { useAllCourses } from '../../courses/hooks/use-course.js';
import styles from './site-form.module.css';

const nameOf = ({ name }) => name;

function Picker({ field: { label, max }, ids, courses, onChange }) {
  const byId = new Map(courses.map((course) => [course.id, course]));
  const items = ids.map((id) => byId.get(id) ?? { id, name: 'Khóa học đã bị xóa' });
  const options = courses.filter((course) => isOnLanding(course) && !ids.includes(course.id)).map(({ id, name, category }) => [id, category ? `${name} (${category})` : name]);
  const moveTo = (from, to) => {
    const next = [...ids];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <>
      <p className={styles.label} aria-hidden="true">
        {label} <span className={styles.count}>({ids.length})</span>
      </p>
      {ids.length === 0 && <p className={styles.empty}>Chưa chọn khóa nào: trang chủ tự lấy khóa đầu tiên của mỗi chương trình.</p>}
      <SortableList items={items} nameOf={nameOf} onMove={moveTo} className={styles.items} rowClassName={styles.item}>
        {(course, index, handle) => (
          <div className={styles.itemHead}>
            {handle}
            <span className={styles.courseName}>
              <strong className={styles.name}>{course.name}</strong>
              {!isOnLanding(course) && <span className={styles.count}>Đang ẩn trên trang giới thiệu</span>}
            </span>
            <div className={styles.rowActions}>
              <ReorderButtons id={course.id} name={course.name} index={index} count={items.length} onMove={(from, step) => moveTo(from, from + step)} />
              <IconButton icon={X} label={`Bỏ khóa nổi bật: ${course.name}`} onClick={() => onChange(ids.filter((id) => id !== course.id))} />
            </div>
          </div>
        )}
      </SortableList>
      <SelectField
        label="Thêm khóa nổi bật"
        hint={`Chỉ có khóa đang hoạt động và công khai, tối đa ${max} khóa`}
        options={[['', 'Chọn khóa học'], ...options]}
        value=""
        disabled={ids.length >= max || options.length === 0}
        onChange={(event) => event.target.value && onChange([...ids, event.target.value])}
      />
    </>
  );
}

export function FeaturedCourses({ field, ids, error, onChange }) {
  const query = useAllCourses();
  return (
    <div role="group" aria-label={field.label} className={styles.listField}>
      <QueryView query={query}>{(courses) => <Picker field={field} ids={ids} courses={courses} onChange={onChange} />}</QueryView>
      <FieldError>{error}</FieldError>
    </div>
  );
}
