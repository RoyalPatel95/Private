import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const statusOf = e => e.status || 'new';

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((text, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setList(l => [...l, { id, text, kind }]);
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">{list.map(t => <div key={t.id} className={`toast ${t.kind}`}>{t.text}</div>)}</div>
    </ToastCtx.Provider>
  );
}

export function Modal({ title, onClose, wide, children }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="overlay adm-overlay">
      <div className={`modal adm-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="row between"><h3>{title}</h3><button type="button" className="x" aria-label="Close" onClick={onClose}>×</button></div>
        {children}
      </div>
    </div>
  );
}

export function Confirm({ title, text, label = 'Delete', busy, onYes, onNo }) {
  return (
    <Modal title={title} onClose={onNo}>
      <p className="muted" style={{ margin: 0 }}>{text}</p>
      <div className="row end"><button type="button" className="btn ghost small" onClick={onNo}>Cancel</button>
        <button type="button" className="btn danger small" disabled={busy} onClick={onYes}>{busy ? 'Please wait…' : label}</button></div>
    </Modal>
  );
}

export const Badge = ({ kind = 'new', children }) => <span className={`badge b-${kind}`}>{children}</span>;
export const Empty = ({ children }) => <div className="adm-empty">{children}</div>;
