export function answerAlternatives(item) {
  if (Array.isArray(item?.alternatives)) {
    const values = [...new Set(item.alternatives.map(String).filter(Boolean))];
    if (values.length > 1) return values;
  }
  const match = String(item?.unsure || '').match(/^(.+?) or (.+?) for (?:the )?answer$/i);
  return match ? [match[1].trim(), match[2].trim()] : [];
}

export function nextOpenReadingMark(items, currentIndex) {
  const index = items.findIndex((item, index) => index > currentIndex && item.unsure);
  return index < 0 ? null : index;
}
