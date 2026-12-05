// Same behaviour as formatError() in the old index.html.
export function formatError(error) {
  if (typeof error === 'string') return error;
  if (!error || typeof error !== 'object') return String(error);

  const parts = [];
  if (error.type) parts.push(`Type: ${error.type}`);
  if (error.message) parts.push(error.message);
  if (!error.message && error.token) parts.push(error.token);
  if (error.traceback) parts.push(`Traceback:\n${error.traceback}`);
  return parts.length ? parts.join('\n') : JSON.stringify(error, null, 2);
}
