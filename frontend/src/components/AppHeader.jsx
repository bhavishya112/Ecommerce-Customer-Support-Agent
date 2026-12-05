import { motion } from 'motion/react';
import { Wordmark } from './Logo';

export default function AppHeader({ running }) {
  return (
    <motion.header
      className="app-header"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="column app-header-row">
        <Wordmark size={16} />
        <span className={`presence${running ? ' is-working' : ''}`}>
          <span className="presence-dot" />
          {running ? 'Working' : 'Store assistant'}
        </span>
      </div>
    </motion.header>
  );
}
