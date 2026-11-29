import { MessageCircle } from "lucide-react";
import { CARD, bP, bR, bS, sm, fdt, rupiah, telatHari, dendaHitung } from "../lib/ui";
import { waLink } from "../lib/info";
import { Badge } from "./Bits";
import ItemImg from "./ItemImg";
export default function LoanCard({ l, admin, onAct }) {
  const A = (a, t, c) => <button onClick={() => onAct(a, l)} className={c + sm}>{t}</button>;
  const late = l.status === "disetujui" && telatHari(l) > 0, denda = late ? dendaHitung(l) : l.denda, idx = { menunggu: 0, disetujui: 1, selesai: 2 }[l.status];
  const nama = l.nama_peminjam || l.profiles?.nama, nim = l.nim_peminjam || l.profiles?.nim;
  let b = null;
  if (admin) { if (l.status === "menunggu") b = <>{A("setuju", "Setujui", bP)}{A("tolak", "Tolak", bR)}</>; else if (l.status === "disetujui") b = A("selesai", "Konfirmasi pengembalian", bP); else if (l.status === "selesai" && l.denda > 0 && !l.denda_lunas) b = A("lunas", "Tandai denda lunas", bS); }
  else if (l.status === "menunggu") b = A("batal", "Batalkan", bS);
  return (
    <div className={CARD + " mb-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"}>
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <ItemImg item={{ ...l.items, id: l.item_id }} className="aspect-square w-16 flex-none rounded-xl" />
        <div className="min-w-0 flex-1 break-words">
          <h3 className="font-bold leading-snug">{l.items?.nama} × {l.qty}</h3>
          {admin && <p className="text-sm font-semibold text-slate-700">{nama}{nim ? " (" + nim + ")" : ""}{l.no_wa && <a href={waLink(l.no_wa)} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-1 font-medium text-emerald-600"><MessageCircle size={14} />{l.no_wa}</a>}</p>}
          <p className="text-sm text-slate-500">{fdt(l.mulai)} → {fdt(l.selesai)}</p>
          <p className="text-sm text-slate-500">{l.tujuan}</p>
          {l.catatan_admin && <p className="text-sm text-rose-600">Catatan admin: {l.catatan_admin}</p>}
          {l.kondisi_kembali && <p className="text-sm text-slate-500">Kondisi saat kembali: {l.kondisi_kembali}</p>}
          {denda > 0 && <p className={"text-sm font-semibold " + (l.denda_lunas ? "text-emerald-600" : "text-rose-600")}>{late ? "Denda berjalan " : "Denda "}{rupiah(denda)}{l.status === "selesai" ? (l.denda_lunas ? " (lunas)" : " (belum lunas)") : ""}</p>}
          {l.status !== "ditolak" && <ol className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">{["Diajukan", "Dipinjam", "Dikembalikan"].map((s, n) => <li key={s} className="flex items-center gap-1.5"><span className={"h-2 w-2 rounded-full " + (n <= idx ? "bg-blue-600" : "bg-slate-300")} /><span className={n <= idx ? "font-semibold text-slate-700" : "text-slate-400"}>{s}</span></li>)}</ol>}
        </div></div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">{late ? <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">Terlambat {telatHari(l)} hari</span> : <Badge s={l.status} />}{b}</div>
    </div>);
}
