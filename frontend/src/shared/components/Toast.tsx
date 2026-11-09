import React from 'react';
import { useApp } from '../../app/providers/AppContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useApp();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-md animate-fade-in shadow-xl rounded-xl border border-teal-500/40 bg-slate-900/95 text-white p-4 backdrop-blur-md flex items-start gap-3 transition-all"
    >
      <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
      <div className="text-sm font-medium leading-snug">
        {toastMessage}
      </div>
    </div>
  );
};
