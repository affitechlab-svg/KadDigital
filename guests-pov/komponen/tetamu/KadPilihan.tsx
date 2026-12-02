"use client";

/** Satu gambar/video yang dipilih tetamu, dengan caption sendiri. */
export function KadPilihan({
  url,
  jenisMime,
  namaFail,
  no,
  caption,
  sibuk,
  onCaption,
  onBuang,
}: {
  url: string;
  jenisMime: string;
  namaFail: string;
  no: number;
  caption: string;
  sibuk: boolean;
  onCaption: (v: string) => void;
  onBuang: () => void;
}) {
  return (
    <li className="flex gap-3 rounded-2xl border border-garis bg-latar p-2">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-pic">
        {jenisMime.startsWith("video/") ? (
          <video src={url} className="h-full w-full object-cover" muted playsInline />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- pratonton blob tempatan
          <img src={url} alt="" className="h-full w-full object-cover" />
        )}
        {!sibuk && (
          <button
            type="button"
            onClick={onBuang}
            aria-label={`Buang ${namaFail}`}
            className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-dakwat/80 text-sm font-bold text-white"
          >
            ✕
          </button>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <label className="text-xs font-extrabold text-dakwat-lembut" htmlFor={`caption-${no}`}>
          Caption gambar {no} (pilihan)
        </label>
        <textarea
          id={`caption-${no}`}
          aria-label={`Caption gambar ${no}`}
          className="input mt-1 min-h-16 flex-1 px-3 py-2 text-[16px] leading-snug"
          value={caption}
          onChange={(e) => onCaption(e.target.value)}
          maxLength={500}
          disabled={sibuk}
          placeholder={no === 1 ? "cth: Selamat pengantin baru! 🤍" : "Cerita di sebalik gambar ini…"}
        />
        <p className="mt-0.5 text-right text-[11px] font-semibold text-dakwat-lembut">{caption.length}/500</p>
      </div>
    </li>
  );
}
