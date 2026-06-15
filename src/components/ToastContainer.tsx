import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/utils';

export default function ToastContainer() {
  const { toasts, removeToast } = useAppStore();

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-success-500" />,
    error: <XCircle className="w-5 h-5 text-danger-500" />,
    info: <Info className="w-5 h-5 text-blue-500" />,
  };

  const bgColors = {
    success: 'bg-success-50 border-success-500/20',
    error: 'bg-danger-50 border-danger-500/20',
    info: 'bg-blue-50 border-blue-500/20',
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-lg border shadow-soft animate-slide-up min-w-[300px]',
            bgColors[toast.type]
          )}
        >
          {icons[toast.type]}
          <span className="flex-1 text-sm font-medium text-zinc-800">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="p-1 hover:bg-black/5 rounded"
          >
            <X className="w-4 h-4 text-zinc-500" />
          </button>
        </div>
      ))}
    </div>
  );
}
