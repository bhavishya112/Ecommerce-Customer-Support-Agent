import { useLayoutEffect } from 'react';
import { ArrowUp, Square } from 'lucide-react';

const MAX_HEIGHT = 160; // same cap as the old textarea

export default function Composer({ value, onChange, onSubmit, running, onStop, inputRef }) {
  // Auto-grow, same behaviour as resizeQueryInput() in the old page.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? 'auto' : 'hidden';
  }, [value, inputRef]);

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSubmit();
    }
  };

  const canSend = value.trim().length > 0;

  return (
    <div className={`composer${running ? ' is-running' : ''}`}>
      <span className="composer-sweep" aria-hidden="true" />
      <textarea
        ref={inputRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Ask Trove anything…"
        aria-label="Message Trove"
        autoComplete="off"
      />
      {running ? (
        <button type="button" className="send is-stop" onClick={onStop} aria-label="Stop">
          <Square size={14} fill="currentColor" strokeWidth={0} />
        </button>
      ) : (
        <button
          type="button"
          className="send"
          onClick={() => onSubmit()}
          disabled={!canSend}
          aria-label="Send"
        >
          <ArrowUp size={20} strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
}
