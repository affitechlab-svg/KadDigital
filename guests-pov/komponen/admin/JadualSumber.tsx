import type { BarisSumber } from "@/lib/lead";

/** Lawatan & leads ikut akaun/sumber (7 & 30 hari). */
export function JadualSumber({ baris }: { baris: BarisSumber[] }) {
  if (!baris.length) {
    return <p className="kad font-semibold text-dakwat-lembut">Belum ada lawatan direkod. Kongsi pautan akaun di bawah untuk mula menjejak.</p>;
  }
  return (
    <div className="kad overflow-x-auto p-0">
      <table className="w-full min-w-[520px] text-left text-sm" data-ujian="jadual-sumber">
        <thead className="border-b border-garis text-xs font-extrabold text-dakwat-lembut">
          <tr>
            <th className="px-4 py-3">Sumber / akaun</th>
            <th className="px-4 py-3 text-right">Lawatan 7 hari</th>
            <th className="px-4 py-3 text-right">Lawatan 30 hari</th>
            <th className="px-4 py-3 text-right">Leads 30 hari</th>
            <th className="px-4 py-3 text-right">Jadi tempahan</th>
            <th className="px-4 py-3 text-right">Kadar lead</th>
          </tr>
        </thead>
        <tbody>
          {baris.map((b) => (
            <tr key={b.sumber} className="border-b border-garis font-bold last:border-0">
              <td className="px-4 py-3">📍 {b.sumber}</td>
              <td className="px-4 py-3 text-right">{b.lawatan7}</td>
              <td className="px-4 py-3 text-right">{b.lawatan30}</td>
              <td className="px-4 py-3 text-right">{b.lead30}</td>
              <td className="px-4 py-3 text-right">{b.tempahan30}</td>
              <td className="px-4 py-3 text-right">{b.kadar === null ? "–" : `${b.kadar}%`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
