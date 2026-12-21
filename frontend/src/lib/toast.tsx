"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";

type Toast = { message: string; actionLabel?: string; onAction?: () => void };
const ToastContext = createContext<(t: Toast) => void>(() => {});

// A small message at the bottom of the screen, with an optional "Undo"
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((t: Toast) => {
    clearTimeout(timer.current);
    setToast(t);
    timer.current = setTimeout(() => setToast(null), 5000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-6 left-6 z-50">
        {toast && (
          <div className="pointer-events-auto flex items-center gap-4 rounded-xl bg-ink px-5 py-3.5 text-[15px] text-white shadow-[0_16px_36px_rgba(27,24,48,0.3)]">
            <span>{toast.message}</span>
            {toast.actionLabel && (
              <button
                type="button"
                className="font-bold text-mustard hover:underline"
                onClick={() => {
                  toast.onAction?.();
                  setToast(null);
                }}
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
