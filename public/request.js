export async function runRequest(load, { signal, onResult }) {
  const result = await load(signal);
  if (signal.aborted) return null;
  onResult(result);
  return result;
}
