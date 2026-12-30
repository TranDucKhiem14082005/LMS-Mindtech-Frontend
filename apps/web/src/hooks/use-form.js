import { useCallback, useState } from 'react';

export function useForm(initialValues) {
  const [baseline, setBaseline] = useState(initialValues);
  const [values, setValues] = useState(initialValues);

  // value có thể là hàm nhận giá trị hiện tại, giống useState.
  const setValue = useCallback((name, value) => setValues((current) => ({ ...current, [name]: typeof value === 'function' ? value(current[name]) : value })), []);
  const reset = useCallback((next) => {
    setBaseline(next);
    setValues(next);
  }, []);

  const commit = useCallback((saved) => setBaseline((current) => ({ ...current, ...saved })), []);

  const changedKeys = Object.keys(values).filter((key) => values[key] !== baseline[key]);

  return {
    values,
    setValue,
    reset,
    commit,
    isDirty: changedKeys.length > 0,
    changes: Object.fromEntries(changedKeys.map((key) => [key, values[key]])),
    bind: (name) => ({ name, value: values[name], onChange: (event) => setValue(name, event.target.value) }),
    bindCheckbox: (name) => ({ name, checked: values[name], onChange: (event) => setValue(name, event.target.checked) }),
  };
}
