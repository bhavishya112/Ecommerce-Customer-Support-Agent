import { motion } from 'motion/react';
import { Menu } from 'lucide-react';

export default function AppHeader({ running, menuOpen, onToggleAccountMenu }) {
  return (
    <motion.header
      className="app-header"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="app-header-row">
        <button
          className="icon-button menu-button"
          type="button"
          onClick={onToggleAccountMenu}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="account-sidebar"
        >
          <Menu size={20} />
        </button>
        <span className={`presence${running ? ' is-working' : ''}`}>
          <span className="presence-dot" />
          {running ? 'Working' : 'Store assistant'}
        </span>
      </div>
    </motion.header>
  );
}
