export function normaliseReading(reading) {
  const sourceItems = Array.isArray(reading?.items) ? reading.items : [];
  const manual = sourceItems.length === 0;
  const items = manual ? Array.from({ length: 4 }, () => ({ q: '', a: '', unsure: false })) : sourceItems.map((item) => ({
    q: String(item?.q ?? '').trim(),
    a: String(item?.a ?? '').trim(),
    unsure: item?.unsure ?? false,
    alternatives: Array.isArray(item?.alternatives) ? item.alternatives.map(String) : []
  }));
  return {
    name: String(reading?.name ?? '').trim(),
    subject: String(reading?.subject ?? '').trim(),
    items,
    manual
  };
}

export function errorActions({ hasReading, hasImage, hasSample }) {
  const actions = [{ action: 'home', label: 'Start again' }];
  if (hasReading) {
    actions.push({ action: 'back-reading', label: 'Fix what it read' });
    actions.push({ action: 'retry-diagnosis', label: 'Try this check again' });
  } else if (hasImage || hasSample) {
    actions.push({ action: 'retry-read', label: hasImage ? 'Try this photo again' : 'Try this sample again' });
  }
  if (hasImage) actions.push({ action: 'choose-picture', label: 'Choose another photo' });
  return actions;
}
