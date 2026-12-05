import { useState } from 'react';
import { ArrowUpRight, ImageOff } from 'lucide-react';
import { CURRENCY } from '../config';

function formatPrice(price) {
  const text = String(price).trim();
  if (/^\d+(\.\d+)?$/.test(text)) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: CURRENCY,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Number(text));
  }
  return text; // already formatted by the backend, e.g. "₹29,999"
}

export default function ProductCard({ product }) {
  const [broken, setBroken] = useState(false);
  const { name, price, image, url, description } = product;

  return (
    <article className="product-card">
      <div className={`product-media${image && !broken ? '' : ' is-placeholder'}`}>
        {image && !broken ? (
          <img src={image} alt={name} loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <div className="product-placeholder" aria-hidden="true">
            {image ? <ImageOff size={22} strokeWidth={1.5} /> : <span>{name.trim().charAt(0)}</span>}
          </div>
        )}
      </div>
      <div className="product-body">
        <h3 className="product-name">{name}</h3>
        <p className="product-price">{formatPrice(price)}</p>
        {description && <p className="product-desc">{description}</p>}
        {url && (
          <a className="product-link" href={url} target="_blank" rel="noopener noreferrer">
            View product <ArrowUpRight size={15} strokeWidth={2} />
          </a>
        )}
      </div>
    </article>
  );
}
