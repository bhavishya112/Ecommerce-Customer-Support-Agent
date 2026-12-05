import { API_URL, USER_ID, CONV_ID } from '../config';

/**
 * THE BACKEND CONTRACT. Ported 1:1 from the old index.html:
 *
 *   POST /chat   body: { query, user_id: 1, conv_id: 1 }
 *   Response:    a stream of SSE-style blocks separated by a blank line
 *                  event: <name>\n data: <json>
 *   Events:      thinking {token} | tool_call {data} | tool_result {result,error}
 *                error {…} | message "text" | {token|content|error|done} | done
 *
 * Nothing in the UI talks to the network except this function.
 */
export async function streamChat({ query, signal, handlers }) {
  const response = await fetch(API_URL, {
    signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, user_id: USER_ID, conv_id: CONV_ID }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let payload;
    try {
      payload = JSON.parse(errorText);
    } catch {
      handlers.onError(errorText || `Server error ${response.status}`);
      return;
    }
    handlers.onError(payload.error || payload.detail || payload);
    return;
  }

  const reader = response.body.getReader();
  const onAbort = () => reader.cancel().catch(() => {});
  signal.addEventListener('abort', onAbort);

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');

      const events = buffer.split('\n\n');
      buffer = events.pop();

      for (const event of events) {
        if (!event.trim()) continue;

        let eventName = 'message';
        let data = '';
        for (const line of event.split('\n')) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          else if (line.startsWith('data:')) data = line.slice(5).trim();
        }

        if (dispatch(eventName, data, handlers) === 'break') break;
      }
    }
  } finally {
    signal.removeEventListener('abort', onAbort);
  }
}

function parse(data) {
  try {
    return { ok: true, value: JSON.parse(data) };
  } catch {
    console.warn('[chatStream] ignored malformed event data:', data);
    return { ok: false };
  }
}

function dispatch(eventName, data, h) {
  if (eventName === 'error') {
    const p = parse(data);
    h.onError(p.ok ? p.value : data);
    return;
  }

  if (eventName === 'thinking') {
    const p = parse(data);
    if (p.ok && p.value?.token) h.onThinking(p.value.token);
    return;
  }

  if (eventName === 'tool_call') {
    const p = parse(data);
    if (p.ok) h.onToolCall(p.value?.data);
    return;
  }

  if (eventName === 'tool_result') {
    if (!data) return;
    const p = parse(data);
    if (!p.ok) return;
    const toolResult = p.value;
    const result = toolResult?.result;
    const failed = result?.status === 'error' || Boolean(toolResult?.error);
    if (failed) h.onError(result?.error || toolResult.error || result);
    h.onToolResult(toolResult, failed);
    return;
  }

  if (eventName === 'done') return 'break';

  if (eventName === 'message' && data) {
    const p = parse(data);
    if (!p.ok) return;
    const chunk = p.value;

    if (chunk && chunk.error) {
      h.onError(chunk.error);
      return;
    }

    const textToken =
      typeof chunk === 'string' ? chunk : chunk?.token || chunk?.content || '';
    h.onMessage(textToken);

    if (chunk && chunk.done) return 'break';
  }
}
