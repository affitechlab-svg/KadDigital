"use client";

/** Butang hantar borang yang minta pengesahan dahulu (cth. padam). */
export function ButangSahkan({ mesej, className, children }: { mesej: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(mesej)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
