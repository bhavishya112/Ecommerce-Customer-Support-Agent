import { useState } from 'react';
import { motion } from 'motion/react';
import { TroveSymbol } from './Logo';
import { GREETINGS } from '../config';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function Welcome({ name }) {
  // Picked once per visit from a fixed list. No generated text.
  const [line] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);

  return (
    <motion.section className="welcome" variants={container} initial="hidden" animate="show">
      <div className="hero-brand">
        <motion.div variants={item} className="hero-mark">
          <TroveSymbol size={36} />
        </motion.div>
        <motion.h1 variants={item} className="hero-name">trove</motion.h1>
        <motion.p variants={item} className="hero-tag">Find your next good thing.</motion.p>
      </div>
      <motion.div variants={item} className="greeting">
        <h2>Hi, {name}.</h2>
        <p>{line}</p>
      </motion.div>
    </motion.section>
  );
}
