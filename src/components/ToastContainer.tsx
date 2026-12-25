"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { ToastMessage } from "@/types/tweet";

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      dir="rtl"
      className="fixed bottom-5 start-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === "success" ? (
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-500" />
          ) : toast.type === "error" ? (
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-500" />
          ) : (
            <Info className="h-4.5 w-4.5 shrink-0 text-sky-500" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 text-xs font-medium text-slate-800 shadow-lg backdrop-blur-md dark:border-zinc-700/80 dark:bg-zinc-900/95 dark:text-zinc-100"
          >
            {icon}
            <p className="flex-1 leading-relaxed text-start">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
              aria-label="بستن اعلان"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
