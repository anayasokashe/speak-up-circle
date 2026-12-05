import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastBanner() {
  const { toast, clearToast } = useApp();

  if (!toast) {
    return null;
  }

  const styles =
    toast.tone === 'error'
      ? 'border-red-200 bg-white text-red-600 dark:border-red-900/70 dark:bg-slate-900 dark:text-red-400'
      : toast.tone === 'success'
        ? 'border-emerald-200 bg-white text-emerald-600 dark:border-emerald-900/70 dark:bg-slate-900 dark:text-emerald-400'
        : 'border-slate-200 bg-white text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-indigo-400';

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'success'
        ? CheckCircle2
        : Info;

  return (
    <div className="fixed bottom-20 right-4 z-50 md:bottom-6 md:right-6">
      <div
        role="status"
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg ${styles}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
          {toast.message}
        </span>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Dismiss message"
          className="ml-1 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
