"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FiAlertTriangle, FiCheck, FiInfo, FiX } from "react-icons/fi";

export type ToastTone = "error" | "warning" | "success" | "info";

type ToastItem = {
  id: string;
  message: string;
  tone: ToastTone;
};

type ToastApi = {
  push: (message: string, tone?: ToastTone) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  success: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const DURATION_MS = 3500;

const toneStyles: Record<
  ToastTone,
  { box: string; icon: typeof FiInfo }
> = {
  error: {
    box: "border-[#e8b4ac] bg-[#fdf2f0] text-[#a33b2c]",
    icon: FiAlertTriangle,
  },
  warning: {
    box: "border-[#e8d4a0] bg-[#fdf8ee] text-[#8a6518]",
    icon: FiAlertTriangle,
  },
  success: {
    box: "border-[#b7d4c2] bg-[#f1f8f3] text-[#1f5c3d]",
    icon: FiCheck,
  },
  info: {
    box: "border-line bg-white text-ink",
    icon: FiInfo,
  },
};

function ToastCard({
  item,
  onClose,
}: {
  item: ToastItem;
  onClose: (id: string) => void;
}) {
  const style = toneStyles[item.tone];
  const Icon = style.icon;

  useEffect(() => {
    const t = window.setTimeout(() => onClose(item.id), DURATION_MS);
    return () => window.clearTimeout(t);
  }, [item.id, onClose]);

  return (
    <div
      role="status"
      className={`pointer-events-auto flex w-[min(22rem,calc(100vw-2rem))] items-start gap-2.5 border px-3 py-2.5 shadow-lg ${style.box}`}
    >
      <Icon size={16} className="mt-0.5 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1 text-sm leading-snug">{item.message}</p>
      <button
        type="button"
        onClick={() => onClose(item.id)}
        className="shrink-0 opacity-60 hover:opacity-100"
        aria-label="Dismiss"
      >
        <FiX size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((message: string, tone: ToastTone = "info") => {
    const text = message.trim();
    if (!text) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setItems((prev) => [...prev.slice(-4), { id, message: text, tone }]);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      push,
      error: (message) => push(message, "error"),
      warning: (message) => push(message, "warning"),
      success: (message) => push(message, "success"),
      info: (message) => push(message, "info"),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex flex-col gap-2">
        {items.map((item) => (
          <ToastCard key={item.id} item={item} onClose={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
