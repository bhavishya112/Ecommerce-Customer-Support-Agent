import { useCallback, useRef, useState } from 'react';
import { streamChat } from '../lib/chatStream';
import {
  applyError, applyText, applyThinking, applyToolCall, applyToolResult,
  createAssistantTurn, createUserTurn, finalize,
} from '../lib/turnState';

export function useChat() {
  const [turns, setTurns] = useState([]);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);
  const abortRef = useRef(null);

  const patch = useCallback(
    (id, fn) => setTurns((ts) => ts.map((t) => (t.id === id ? fn(t) : t))),
    [],
  );

  const send = useCallback(
    async (raw) => {
      const query = raw.trim();
      if (!query || runningRef.current) return false;

      runningRef.current = true;
      setRunning(true);

      const user = createUserTurn(query);
      const bot = createAssistantTurn();
      setTurns((ts) => [...ts, user, bot]);

      const controller = new AbortController();
      abortRef.current = controller;

      // Streamed text arrives token by token; batch it to one render per frame.
      let pending = '';
      let raf = 0;
      const flush = () => {
        raf = 0;
        if (!pending) return;
        const chunk = pending;
        pending = '';
        patch(bot.id, (t) => applyText(t, chunk));
      };

      try {
        await streamChat({
          query,
          signal: controller.signal,
          handlers: {
            onThinking: (tok) => patch(bot.id, (t) => applyThinking(t, tok)),
            onToolCall: (data) => patch(bot.id, (t) => applyToolCall(t, data)),
            onToolResult: (res, failed) => patch(bot.id, (t) => applyToolResult(t, res, failed)),
            onError: (err) => patch(bot.id, (t) => applyError(t, err)),
            onMessage: (tok) => {
              if (tok) {
                pending += tok;
                if (!raf) raf = requestAnimationFrame(flush);
              } else {
                patch(bot.id, (t) => applyText(t, ''));
              }
            },
          },
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          patch(bot.id, (t) => applyError(t, 'Connection error: ' + err.message));
        }
      } finally {
        if (raf) cancelAnimationFrame(raf);
        flush();
        patch(bot.id, (t) => finalize(t, { stopped: controller.signal.aborted }));
        runningRef.current = false;
        abortRef.current = null;
        setRunning(false);
      }
      return true;
    },
    [patch],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const clear = useCallback(() => setTurns([]), []);

  return { turns, running, send, stop, clear };
}
