export function sampleMisfitPhoto(sample, question) {
  if (sample !== 'noah') return null;
  if (question === '19 + 27') return '/samples/noah-19-plus-27.jpg';
  if (question === '39 + 37') return '/samples/noah-39-plus-37.jpg';
  return null;
}
