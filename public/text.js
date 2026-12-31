export const they = Object.freeze({ subject: 'they', object: 'them', possessive: 'their' });

export function childName(value) {
  const name = String(value ?? '').trim();
  return name || 'your child';
}

export function childPossessive(value) {
  return `${childName(value)}’s`;
}
