import { motion } from 'motion/react';
import { Package, Scale, Search, Store, Tag } from 'lucide-react';
import { PROMPT_CARDS } from '../config';

const ICONS = { tag: Tag, compare: Scale, order: Package, store: Store, search: Search };

export default function PromptCards({ onPick }) {
  return (
    <motion.div
      className="prompt-cards"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6, transition: { duration: 0.18 } }}
      transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {PROMPT_CARDS.map(({ icon, category, prompt }) => {
        const Icon = ICONS[icon] ?? Search;
        return (
          <button key={prompt} type="button" className="prompt-card" onClick={() => onPick(prompt)}>
            <span className="prompt-icon"><Icon size={16} strokeWidth={1.8} /></span>
            <span className="prompt-category">{category}</span>
            <span className="prompt-text">{prompt}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
