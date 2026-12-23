import { useEffect, useState } from 'react';
import { LogOut, Trash2, X } from 'lucide-react';
import { Wordmark } from './Logo';

export default function AccountSidebar({
  open,
  onClose,
  onLogout,
  onDelete,
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setDeleteOpen(false);
      return;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const confirmDelete = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onDelete(password);
      setDeleteOpen(false);
      setPassword('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const sidebar = (
    <aside
      id="account-sidebar"
      className={`account-sidebar${open ? ' is-open' : ''}`}
      aria-label="Account settings"
      aria-hidden={!open}
      inert={!open}
    >
      <div className="account-sidebar-head">
        <Wordmark size={18} />
        <button className="icon-button sidebar-close" type="button" onClick={onClose} aria-label="Close account menu">
          <X size={18} />
        </button>
      </div>

      <div className="account-sidebar-section">
        <p className="account-sidebar-label">Account</p>
        <button className="sidebar-action" type="button" onClick={onLogout}>
          <LogOut size={17} />
          Log out
        </button>
        <button
          className="sidebar-action is-danger"
          type="button"
          onClick={() => { setDeleteOpen(true); setError(''); }}
        >
          <Trash2 size={17} />
          Delete account
        </button>
      </div>

      {deleteOpen && (
        <div className="delete-confirm" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <button className="icon-button delete-confirm-close" type="button" onClick={() => setDeleteOpen(false)} aria-label="Cancel account deletion">
            <X size={16} />
          </button>
          <h2 id="delete-title">Delete account?</h2>
          <p>This permanently removes your account. This cannot be undone.</p>
          <form onSubmit={confirmDelete}>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && <p className="delete-error" role="alert">{error}</p>}
            <div className="delete-confirm-actions">
              <button type="button" className="delete-cancel" onClick={() => setDeleteOpen(false)}>Cancel</button>
              <button type="submit" className="delete-confirm-button" disabled={submitting}>
                {submitting ? 'Deleting…' : 'Delete account'}
              </button>
            </div>
          </form>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {open && <button className="account-sidebar-backdrop" type="button" onClick={onClose} aria-label="Close account menu" />}
      {sidebar}
    </>
  );
}
