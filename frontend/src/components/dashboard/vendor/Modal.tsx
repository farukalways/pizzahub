"use client";

import { useEffect, type ReactNode } from "react";
import { btnCancel, card, heading } from "./styles";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ title, onClose, children }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/60 p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className={`${card} max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5`}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className={`text-xl font-bold ${heading}`}>{title}</h2>
          <button type="button" className={btnCancel} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
