import { useState } from 'react';
import { useClasses } from '../../classes/hooks/use-classes.js';

// Chọn sẵn lớp hiện tại; chưa có lớp thì chọn sẵn khi khóa chỉ có đúng một lớp đang học.
export function useClassChoice(courseId, current) {
  const query = useClasses(courseId);
  const [picked, setPicked] = useState(null);
  const classes = (query.data ?? []).filter(({ status }) => status !== 'finished');
  const active = classes.filter(({ status }) => status === 'active');
  const currentId = classes.find(({ id }) => id === current?.id)?.id ?? '';
  const suggestedId = currentId || (active.length === 1 ? active[0].id : '');
  return {
    value: picked && picked.courseId === courseId ? picked.id : suggestedId,
    currentId,
    isLoading: query.isLoading,
    onChange: (id) => setPicked({ courseId, id }),
  };
}
