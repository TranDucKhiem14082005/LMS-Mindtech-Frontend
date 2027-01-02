import { t } from '../../i18n/i18n.js';

let lastId = 0;

export const newModule = ({ fromSession = '', toSession = '', title = '', content = '', output = '' } = {}) => ({
  id: `module-${++lastId}`,
  fromSession: String(fromSession),
  toSession: String(toSession),
  title,
  content,
  output,
});

const CURRICULUM_KEYS = ['outcomes', 'modules', 'foundation', 'nextSteps'];
const NUMBER_KEYS = ['sessionCount', 'sessionMinutes'];
export const CURRICULUM_FIELDS = [...NUMBER_KEYS, ...CURRICULUM_KEYS];

export const toCurriculumValues = (course) => ({
  sessionCount: String(course?.sessionCount ?? ''),
  sessionMinutes: String(course?.sessionMinutes ?? ''),
  outcomes: (course?.curriculum?.outcomes ?? []).join('\n'),
  modules: (course?.curriculum?.modules ?? []).map(newModule),
  foundation: course?.curriculum?.foundation ?? '',
  nextSteps: course?.curriculum?.nextSteps ?? '',
});

const linesOf = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);
const isBetween = (value, max) => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= max;
const isSession = (value) => value !== '' && isBetween(value, 200);

export function curriculumProblems({ sessionCount, sessionMinutes, outcomes, modules }) {
  const problems = {
    sessionCount: sessionCount && !isBetween(sessionCount, 200) && t('Số buổi từ 1 đến 200.'),
    sessionMinutes: sessionMinutes && !isBetween(sessionMinutes, 600) && t('Số phút từ 1 đến 600.'),
    outcomes:
      (linesOf(outcomes).length > 30 && t('Tối đa 30 chuẩn đầu ra.')) || (linesOf(outcomes).some((line) => line.length > 500) && t('Mỗi dòng tối đa 500 ký tự.')),
  };
  for (const { id, fromSession, toSession, title } of modules) {
    problems[`${id}.fromSession`] = !isSession(fromSession) && t('Nhập số buổi từ 1 đến 200.');
    problems[`${id}.toSession`] =
      (!isSession(toSession) && t('Nhập số buổi từ 1 đến 200.')) || (Number(toSession) < Number(fromSession) && t('Phải bằng hoặc lớn hơn buổi bắt đầu.'));
    problems[`${id}.title`] = !title.trim() && t('Nhập tên nhóm buổi.');
  }
  return problems;
}

// Backend lưu cả khung một lần, nên đổi một phần vẫn gửi đủ.
export function toCurriculumBody(values, changedKeys) {
  const body = Object.fromEntries(NUMBER_KEYS.filter((key) => changedKeys.includes(key)).map((key) => [key, values[key] === '' ? null : Number(values[key])]));
  if (!CURRICULUM_KEYS.some((key) => changedKeys.includes(key))) return body;
  const modules = values.modules
    .map(({ fromSession, toSession, title, content, output }) => ({
      fromSession: Number(fromSession),
      toSession: Number(toSession),
      title: title.trim(),
      content: content.trim(),
      output: output.trim(),
    }))
    .sort((a, b) => a.fromSession - b.fromSession);
  return { ...body, curriculum: { outcomes: linesOf(values.outcomes), modules, foundation: values.foundation.trim(), nextSteps: values.nextSteps.trim() } };
}
