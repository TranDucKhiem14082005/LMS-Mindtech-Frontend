// views[key] trống nghĩa là khối không có nội dung để hiện.
export const visibleSections = (sections, views) => sections.filter(({ key, isVisible }) => isVisible && views[key]).map(({ key }) => key);

export function arrangeSections(sections, views, startTone = '') {
  let next = startTone;
  return visibleSections(sections, views).map((key, index) => {
    const isFirst = index === 0;
    // Dải điểm mạnh đứng đầu nằm đè lên hero nên không có nền riêng.
    if (key === 'strengths' && isFirst) return { key, tone: '', isFirst };
    const tone = key === 'cta' ? '' : next;
    next = tone ? '' : 'tinted';
    return { key, tone, isFirst };
  });
}
