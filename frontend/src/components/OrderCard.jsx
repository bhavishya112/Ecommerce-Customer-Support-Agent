import { ArrowUpRight } from 'lucide-react';

function tone(status) {
  const s = status.toLowerCase();
  if (/deliver|complete/.test(s) && !/out for|expected/.test(s)) return 'success';
  if (/cancel|fail|return|refund|lost/.test(s)) return 'danger';
  if (/ship|transit|dispatch|out for/.test(s)) return 'accent';
  return 'pending'; // processing, confirmed, packed…
}

export default function OrderCard({ order }) {
  return (
    <article className="order-card">
      <div className="order-top">
        <h3 className="order-id">Order #{order.id}</h3>
        <span className={`status is-${tone(order.status)}`}>
          <span className="status-dot" />
          {order.status}
        </span>
      </div>
      {order.eta && (
        <p className="order-eta">
          <span>Expected</span> {String(order.eta)}
        </p>
      )}
      {order.trackUrl && (
        <a className="product-link" href={order.trackUrl} target="_blank" rel="noopener noreferrer">
          Track order <ArrowUpRight size={15} strokeWidth={2} />
        </a>
      )}
    </article>
  );
}
