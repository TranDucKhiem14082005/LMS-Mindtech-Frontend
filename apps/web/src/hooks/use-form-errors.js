import { useMemo, useState } from 'react';
import { splitErrors } from '../utils/form-errors.js';

export function useFormErrors(serverError, knownFields) {
  const [clientErrors, setClientErrors] = useState({});
  const known = knownFields.join();
  const server = useMemo(() => splitErrors(serverError, known.split(',')), [serverError, known]);
  const hasClientErrors = Object.keys(clientErrors).length > 0;

  return {
    fields: hasClientErrors ? clientErrors : server.fields,
    form: hasClientErrors ? null : server.form,
    check(errors) {
      const present = Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
      setClientErrors(present);
      return Object.keys(present).length === 0;
    },
  };
}
