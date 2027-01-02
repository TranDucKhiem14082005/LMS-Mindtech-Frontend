import { useState } from 'react';
import { ArrowDownUp, Check, Layers, Plus } from 'lucide-react';
import { Button, ButtonLink } from '../../components/button.jsx';
import { FilterBar, FilterSelect, SearchField } from '../../components/filter-bar.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { ScrollStrip } from '../../components/scroll-strip.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { CourseGroup } from '../../features/courses/components/course-group.jsx';
import { CourseViewDialog } from '../../features/courses/components/course-view-dialog.jsx';
import { DeleteCourseDialog } from '../../features/courses/components/delete-course-dialog.jsx';
import { COURSE_NEEDS, gradeOptions, groupCourses, matchesCourse, needsOf } from '../../features/courses/course-groups.js';
import { useAllCourses } from '../../features/courses/hooks/use-course.js';
import { ManageProgramsDialog } from '../../features/programs/components/manage-programs-dialog.jsx';
import { usePrograms } from '../../features/programs/hooks/use-programs.js';
import { useListParams } from '../../hooks/use-list-params.js';
import { t } from '../../i18n/i18n.js';
import { cx } from '../../utils/class-names.js';
import { COURSE_STATUS, toOptions } from '../../utils/labels.js';
import styles from './courses-page.module.css';

const FILTERS = { q: '', status: '', grade: '', needs: '', programId: '' };
const UNASSIGNED = 'none';
const keyOf = ({ id }) => id ?? UNASSIGNED;

function ProgramPicker({ groups, total, value, onChange }) {
  const options = [{ key: '', name: t('Tất cả'), count: total }, ...groups.map(({ program, courses }) => ({ key: keyOf(program), name: program.name, count: courses.length }))];
  return (
    <ScrollStrip as="div" current={value} role="group" aria-label={t('Chọn chương trình')} trackClassName={styles.programs}>
      {options.map(({ key, name, count }) => (
        <button key={key} type="button" className={cx(styles.program, value === key && styles.selected)} aria-pressed={value === key} onClick={() => onChange(key)}>
          {name} <span className={styles.programCount}>{count}</span>
        </button>
      ))}
    </ScrollStrip>
  );
}

function CourseCatalog({ courses, programs, params, setParam, onOpen }) {
  const [wantsSorting, setWantsSorting] = useState(false);
  const isFiltered = Boolean(params.q || params.status || params.grade || params.needs);
  const needs = needsOf(courses);
  const isSorting = wantsSorting && !isFiltered;
  const allGroups = groupCourses(programs, courses);
  const orderOf = new Map(allGroups.flatMap((group) => group.courses.map(({ id }, index) => [id, index + 1])));
  const groups = allGroups.map(({ program, courses: items }) => ({ program, courses: items.filter((course) => matchesCourse(course, params)) }));
  const selected = groups.some(({ program }) => keyOf(program) === params.programId) ? params.programId : '';
  const shown = groups.filter(({ program, courses: items }) => (!selected || keyOf(program) === selected) && (items.length > 0 || !isFiltered));
  const total = groups.reduce((sum, { courses: items }) => sum + items.length, 0);

  return (
    <>
      <FilterBar label={t('Lọc khóa học')}>
        <SearchField label={t('Tìm kiếm')} placeholder={t('Tên hoặc mã khóa học')} value={params.q} onChange={(value) => setParam('q', value)} />
        <FilterSelect label={t('Khối lớp')} allLabel={t('Mọi khối lớp')} options={gradeOptions(courses)} value={params.grade} onChange={(value) => setParam('grade', value)} />
        <FilterSelect label={t('Trạng thái')} allLabel={t('Mọi trạng thái')} options={toOptions(COURSE_STATUS)} value={params.status} onChange={(value) => setParam('status', value)} />
        {(needs.length > 0 || params.needs) && <FilterSelect label={t('Cần xử lý')} allLabel={t('Mọi khóa học')} options={params.needs ? toOptions(COURSE_NEEDS) : needs} value={params.needs} onChange={(value) => setParam('needs', value)} />}
      </FilterBar>
      <ProgramPicker groups={groups} total={total} value={selected} onChange={(value) => setParam('programId', value)} />
      <div className={styles.toolbar}>
        <p role="status">{isSorting ? t('Kéo thả hoặc dùng nút lên, xuống. Thứ tự được lưu ngay.') : t('{shown} khóa học, xếp từ cơ bản đến nâng cao', { shown: shown.reduce((sum, { courses: items }) => sum + items.length, 0) })}</p>
        <Button icon={isSorting ? Check : ArrowDownUp} aria-pressed={isSorting} disabled={isFiltered || courses.length < 2} title={isFiltered ? t('Bỏ tìm kiếm và bộ lọc để đổi thứ tự') : undefined} onClick={() => setWantsSorting(!isSorting)}>
          {isSorting ? t('Xong') : t('Đổi thứ tự')}
        </Button>
      </div>
      {shown.length === 0 ? (
        <EmptyState title={isFiltered ? t('Không có khóa học phù hợp') : t('Chưa có khóa học')}>{isFiltered ? t('Thử đổi từ khóa, khối lớp hoặc chương trình.') : t('Tạo khóa học đầu tiên để mở lớp và soạn lộ trình.')}</EmptyState>
      ) : (
        shown.map(({ program, courses: items }) => <CourseGroup key={keyOf(program)} program={program} courses={items} orderOf={orderOf} isSorting={isSorting} onOpen={onOpen} />)
      )}
    </>
  );
}

export function CoursesPage() {
  const { params, setParam } = useListParams(FILTERS);
  const courses = useAllCourses();
  const programs = usePrograms();
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});

  return (
    <>
      <PageHeader title={t('Khóa học')}>
        <Button icon={Layers} onClick={() => setOpen({ dialog: 'programs' })}>
          {t('Quản lý chương trình')}
        </Button>
        <ButtonLink to="/admin/courses/new" variant="primary" icon={Plus}>
          {t('Tạo khóa học')}
        </ButtonLink>
      </PageHeader>
      <QueryView query={courses}>
        {(items) => (
          <QueryView query={programs}>
            {(rows) => <CourseCatalog courses={items} programs={rows} params={params} setParam={setParam} onOpen={(name, course) => setOpen({ dialog: name, target: course })} />}
          </QueryView>
        )}
      </QueryView>
      {dialog === 'programs' && <ManageProgramsDialog onClose={close} />}
      {dialog === 'view' && <CourseViewDialog course={target} onClose={close} />}
      {dialog === 'delete' && <DeleteCourseDialog course={target} onClose={close} />}
    </>
  );
}
