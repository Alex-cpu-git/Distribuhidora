import React, { useEffect } from 'react';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface ToastProps {
  message: ToastMessage | null;
  onClose: () => void;
  durationMs?: number;
}

const Toast: React.FC<ToastProps> = ({ message, onClose, durationMs = 2600 }) => {
  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      onClose();
    }, durationMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [message, onClose, durationMs]);

  if (!message) {
    return null;
  }

  return (
    <div className={`toast-notification toast-${message.type}`} role="status" aria-live="polite">
      <span>{message.text}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar notificacion">
        x
      </button>
    </div>
  );
};

export default Toast;
