import { useState } from 'react';
import { motion } from 'motion/react';
import ProductCard from './ProductCard';

const INITIAL = 6;

export default function ProductGrid({ products }) {
  const [all, setAll] = useState(false);
  const shown = all ? products : products.slice(0, INITIAL);
  return (
    <div className="results">
      <div className="product-grid">
        {shown.map((p, i) => (
          <motion.div
            key={p.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(i, 5) * 0.07, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProductCard product={p} />
          </motion.div>
        ))}
      </div>
      {products.length > INITIAL && !all && (
        <button type="button" className="show-more" onClick={() => setAll(true)}>
          Show all {products.length} results
        </button>
      )}
    </div>
  );
}
