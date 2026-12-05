import { TriangleAlert } from 'lucide-react';

export default function ErrorNotice({ message }) {
  const [first, ...rest] = message.split('\n');
  return (
    <div className="notice" role="alert">
      <TriangleAlert size={16} strokeWidth={2} className="notice-icon" />
      <div className="notice-body">
        <p>{first}</p>
        {rest.some((l) => l.trim()) && (
          <details>
            <summary>Details</summary>
            <pre>{rest.join('\n').trim()}</pre>
          </details>
        )}
      </div>
    </div>
  );
}
