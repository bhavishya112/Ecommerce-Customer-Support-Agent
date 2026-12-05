import { motion } from 'motion/react';
import { TroveSymbol } from './Logo';
import ActivityTimeline from './ActivityTimeline';
import Markdown from './Markdown';
import ProductGrid from './ProductGrid';
import OrderCard from './OrderCard';
import ErrorNotice from './ErrorNotice';

function UserMessage({ turn }) {
  return (
    <motion.div
      className="turn user"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <p className="user-bubble">{turn.text}</p>
    </motion.div>
  );
}

function AssistantTurn({ turn }) {
  const running = turn.status === 'running';
  // Result cards appear once the activity block has collapsed, so the live
  // timeline is never pushed out of view while the agent is still working.
  const revealed = turn.activityEndedAt != null;
  return (
    <div className="turn assistant">
      <span className={`glyph${running ? ' is-working' : ''}`}><TroveSymbol size={16} /></span>
      <div className="turn-body">
        <ActivityTimeline turn={turn} />
        {revealed && turn.orders.length > 0 && (
          <div className="results order-list">
            {turn.orders.map((o) => <OrderCard key={o.key} order={o} />)}
          </div>
        )}
        {revealed && turn.products.length > 0 && <ProductGrid products={turn.products} />}
        {turn.text && <Markdown text={turn.text} streaming={running} />}
        {turn.errors.map((msg, i) => <ErrorNotice key={i} message={msg} />)}
        {turn.status === 'stopped' && <p className="stopped-note">You stopped this response.</p>}
      </div>
    </div>
  );
}

export default function Thread({ turns }) {
  return (
    <div className="thread" role="log" aria-live="polite" aria-relevant="additions">
      {turns.map((t) =>
        t.role === 'user' ? <UserMessage key={t.id} turn={t} /> : <AssistantTurn key={t.id} turn={t} />,
      )}
    </div>
  );
}
