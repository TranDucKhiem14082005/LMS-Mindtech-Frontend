import { FilterSelect } from '../../../components/filter-bar.jsx';
import { useListQuery } from '../../../hooks/use-list-query.js';
import { listCourses } from '../api/courses-api.js';

export function CourseFilter(props) {
  const courses = useListQuery(['courses', 'options'], { pageSize: 100, sort: 'name' }, listCourses);
  return <FilterSelect label="Khóa học" allLabel="Mọi khóa học" options={(courses.data?.data ?? []).map(({ id, name }) => [id, name])} {...props} />;
}
