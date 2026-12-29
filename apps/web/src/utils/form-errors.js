export function toFieldErrors(error) {
  const fields = {};
  for (const { field, message } of error?.details ?? []) {
    if (field && !(field in fields)) fields[field] = message;
  }
  return fields;
}

export function splitErrors(error, knownFields) {
  if (!error) return { fields: {}, form: null };
  const all = toFieldErrors(error);
  const fields = {};
  const unknown = [];
  for (const [field, message] of Object.entries(all)) {
    const root = field.split('.')[0];
    if (knownFields.includes(field)) fields[field] = message;
    else if (knownFields.includes(root)) fields[root] ??= message;
    else unknown.push(message);
  }
  const hasKnown = Object.keys(fields).length > 0;
  const form = unknown.length > 0 ? unknown.join(' ') : hasKnown ? null : error.message;
  return { fields, form };
}
