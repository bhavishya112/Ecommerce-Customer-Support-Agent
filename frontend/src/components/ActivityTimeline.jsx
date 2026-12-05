import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Minus, TriangleAlert } from 'lucide-react';

function NodeIcon({ status }) {
  if (status === 'done') return <Check size={11} strokeWidth={3.4} />;
  if (status === 'error') return <TriangleAlert size={11} strokeWidth={2.8} />;
  if (status === 'stopped') return <Minus size={11} strokeWidth={3.4} />;
  return null; // running / pending are drawn with CSS
}

function StepList({ steps }) {
  return (
    <ol className="steps">
      <AnimatePresence initial={false}>
        {steps.map((s) => (
          <motion.li
            key={s.id}
            className={`step is-${s.status}`}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <span className="node"><NodeIcon status={s.status} /></span>
            <span className="step-text">
              <span className="step-label">{s.label}</span>
              {s.detail && <span className="step-detail">{s.detail}</span>}
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

function summaryLabel(turn) {
  if (turn.status === 'stopped') return 'Stopped';
  if (turn.status === 'error') return 'Something went wrong';
  return 'Completed';
}

export default function ActivityTimeline({ turn }) {
  const [open, setOpen] = useState(false);

  const active = turn.status === 'running' && turn.activityEndedAt == null;
  const realSteps = turn.steps.filter((s) => !s.synthetic);
  // A plain reply with no tool use needs no activity block once it is done.
  if (!active && realSteps.length === 0 && !turn.thinking) return null;

  const seconds = ((turn.activityEndedAt ?? turn.startedAt) - turn.startedAt) / 1000;
  const stepCount = turn.steps.length; // every node shown in the list

  return (
    <AnimatePresence initial={false} mode="popLayout">
      {active ? (
        <motion.div
          key="active"
          className="activity is-active"
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="activity-head">
            <span className="sweep-text">Working on your request</span>
          </div>
          <StepList steps={turn.steps} />
        </motion.div>
      ) : (
        <motion.div
          key="done"
          className={`activity is-finished is-${turn.status}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <button
            type="button"
            className="activity-summary"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="summary-badge">
              {turn.status === 'done' ? <Check size={11} strokeWidth={3.4} /> : <NodeIcon status={turn.status} />}
            </span>
            <span className="summary-title">{summaryLabel(turn)}</span>
            {stepCount > 0 && (
              <span className="summary-meta">{stepCount} {stepCount === 1 ? 'step' : 'steps'}</span>
            )}
            <span className="summary-meta">{seconds.toFixed(1)}s</span>
            <span className="summary-toggle">
              View activity
              <ChevronDown size={14} className={open ? 'is-flipped' : ''} />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="body"
                className="activity-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="activity-body-inner">
                  <StepList steps={turn.steps} />
                  {turn.thinking && (
                    <details className="thinking">
                      <summary>Show thinking</summary>
                      <p>{turn.thinking}</p>
                    </details>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
