import { Link } from 'react-router-dom';
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaHeart,
  FaInfoCircle,
  FaShoppingBag,
  FaTimes
} from 'react-icons/fa';
import './CSS/Toast.css';

const icons = {
  cart: FaShoppingBag,
  wishlist: FaHeart,
  success: FaCheckCircle,
  error: FaExclamationCircle,
  info: FaInfoCircle
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="jz-toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.type] || FaInfoCircle;
        return (
          <div key={toast.id} className={`jz-toast jz-toast--${toast.type || 'info'}`}>
            <div className="jz-toast-icon">
              <Icon />
            </div>
            <div className="jz-toast-body">
              <p>{toast.message}</p>
              {toast.action?.to && (
                <Link
                  to={toast.action.to}
                  className="jz-toast-action"
                  onClick={() => onDismiss(toast.id)}
                >
                  {toast.action.label} →
                </Link>
              )}
            </div>
            <button
              type="button"
              className="jz-toast-close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Close notification"
            >
              <FaTimes />
            </button>
          </div>
        );
      })}
    </div>
  );
}
