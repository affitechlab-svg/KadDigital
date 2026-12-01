/** Logo Guest's POV — sama seperti landing page (kamera dengan kanta hati). */
export function Logo({ kecil = false }: { kecil?: boolean }) {
  const s = kecil ? 32 : 40;
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={s} height={s} viewBox="0 0 48 48" aria-hidden="true" className="-rotate-6">
        <defs>
          <linearGradient id="g-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff8a5c" />
            <stop offset="1" stopColor="#ff5a7a" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#g-logo)" />
        <rect x="9" y="16" width="30" height="21" rx="7" fill="#fff" />
        <rect x="17" y="11.5" width="14" height="7" rx="3.5" fill="#fff" />
        <path d="M24 33c-6.2-4.1-8.4-7.2-8.4-9.8a3.8 3.8 0 0 1 8.4-1.6 3.8 3.8 0 0 1 8.4 1.6c0 2.6-2.2 5.7-8.4 9.8z" fill="#ff6f61" />
        <circle cx="34" cy="20.5" r="1.7" fill="#ffd166" />
      </svg>
      <span className={`font-tajuk font-bold tracking-tight ${kecil ? "text-xl" : "text-2xl"}`}>
        guest&apos;s <span className="text-koral">pov</span>
      </span>
    </span>
  );
}
