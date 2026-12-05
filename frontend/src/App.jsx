import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useChat } from './hooks/useChat';
import { PROMPT_AUTOSUBMIT } from './config';
import Background from './components/Background';
import AppHeader from './components/AppHeader';
import Welcome from './components/Welcome';
import PromptCards from './components/PromptCards';
import Composer from './components/Composer';
import Thread from './components/Thread';

export default function App() {
  const { turns, running, send, stop } = useChat();
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const scrollerRef = useRef(null);
  const stickToBottom = useRef(true);

  const empty = turns.length === 0;

  const submit = useCallback(
    (text) => {
      const query = (typeof text === 'string' ? text : input).trim();
      if (!query || running) return;
      stickToBottom.current = true;
      setInput('');
      send(query);
    },
    [input, running, send],
  );

  const pickPrompt = (prompt) => {
    if (PROMPT_AUTOSUBMIT) {
      submit(prompt);
    } else {
      setInput(prompt);
      inputRef.current?.focus();
    }
  };

  // Follow the stream unless the person has scrolled up to read.
  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };
  useEffect(() => {
    const el = scrollerRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [turns]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app${empty ? ' is-empty' : ''}`}>
        <Background />

        <AnimatePresence>{!empty && <AppHeader key="header" running={running} />}</AnimatePresence>

        <div className="scroller" ref={scrollerRef} onScroll={onScroll}>
          <div className="column">{empty ? <Welcome /> : <Thread turns={turns} />}</div>
        </div>

        <motion.div
          layout="position"
          transition={{ type: 'spring', stiffness: 230, damping: 30 }}
          className="dock"
        >
          <div className="column">
            <AnimatePresence initial={false}>
              {empty && <PromptCards key="cards" onPick={pickPrompt} />}
            </AnimatePresence>
            <Composer
              value={input}
              onChange={setInput}
              onSubmit={submit}
              running={running}
              onStop={stop}
              inputRef={inputRef}
            />
            <p className="fineprint">Trove can make mistakes. Check prices and details before you buy.</p>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
