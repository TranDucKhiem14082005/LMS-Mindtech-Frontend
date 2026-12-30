import { useState } from 'react';
import { ArrowDownUp, BookOpen, Plus } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { SelectField } from '../../../components/fields.jsx';
import { QueryView } from '../../../components/states.jsx';
import { CourseGroup } from '../../courses/components/course-group.jsx';
import { FormPanel } from '../../courses/components/form-panel.jsx';
import { groupCourses } from '../../courses/course-groups.js';
import { useAllCourses } from '../../courses/hooks/use-course.js';
import { ManageProgramsDialog } from '../../programs/components/manage-programs-dialog.jsx';
import { usePrograms } from '../../programs/hooks/use-programs.js';
import styles from './site-form.module.css';

function Programs({ programs, courses }) {
  const [programId, setProgramId] = useState('');
  const groups = groupCourses(programs, courses).filter(({ program }) => program.id);
  const current = groups.find(({ program }) => program.id === programId) ?? groups[0];
  const unassigned = courses.length - groups.reduce((sum, group) => sum + group.courses.length, 0);
  return (
    <>
      {unassigned > 0 && <Alert>{unassigned} khóa chưa xếp chương trình nên chưa đổi vị trí được. Mở Khóa học, bấm Sửa thông tin để chọn chương trình.</Alert>}
      {current && (
        <>
          <SelectField label="Chương trình" options={groups.map(({ program, courses: items }) => [program.id, `${program.name} (${items.length} khóa)`])} value={current.program.id} onChange={(event) => setProgramId(event.target.value)} />
          <CourseGroup key={current.program.id} program={current.program} courses={current.courses} isSorting />
        </>
      )}
    </>
  );
}

export function CourseArranger() {
  const courses = useAllCourses();
  const programs = usePrograms();
  const [isManaging, setIsManaging] = useState(false);
  return (
    <FormPanel title="Vị trí và nội dung khóa học" description="Kéo thả hoặc bấm mũi tên để đổi vị trí, thứ tự được lưu ngay và cũng là thứ tự học trong chương trình. Bấm Sửa để đổi tên, ảnh, mô tả, chương trình hoặc ẩn khóa.">
      <div className={styles.rowActions}>
        <Button icon={ArrowDownUp} onClick={() => setIsManaging(true)}>
          Đổi vị trí chương trình
        </Button>
        <ButtonLink to="/admin/courses/new" icon={Plus}>
          Tạo khóa học
        </ButtonLink>
        <ButtonLink to="/admin/courses" icon={BookOpen}>
          Mở danh sách khóa học
        </ButtonLink>
      </div>
      <QueryView query={courses}>{(items) => <QueryView query={programs}>{(rows) => <Programs programs={rows} courses={items} />}</QueryView>}</QueryView>
      {isManaging && <ManageProgramsDialog onClose={() => setIsManaging(false)} />}
    </FormPanel>
  );
}
