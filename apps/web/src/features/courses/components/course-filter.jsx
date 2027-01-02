import { FilterSelect } from '../../../components/filter-bar.jsx';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { t } from '../../../i18n/i18n.js';
import { listCourses } from '../api/courses-api.js';

export function CourseFilter(props) {
  const courses = useListQuery(['courses', 'options'], { pageSize: 100, sort: 'name' }, listCourses);
  return <FilterSelect label={t('Khóa học')} allLabel={t('Mọi khóa học')} options={(courses.data?.data ?? []).map(({ id, name }) => [id, name])} {...props} />;
}
