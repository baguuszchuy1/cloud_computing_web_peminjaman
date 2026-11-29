"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarSearch } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./Auth";
import { Head } from "./Bits";
import ItemImg from "./ItemImg";
import { CARD, IN, bP, sm, ymd, rupiah } from "../lib/ui";
const hari = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
export default function Jadwal() {
  const [d, setD] = useState(ymd(new Date())), [t1, setT1] = useState("08:00"), [t2, setT2] = useState("17:00"), [items, setItems] = useState(null), [res, setRes] = useState({}), [only, setOnly] = useState(false), [busy, setBusy] = useState(false);
  const { user, profile } = useAuth(), r = useRouter();
  useEffect(() => { supabase.from("item_stock").select("*").order("nama").then(({ data }) => setItems(data || [])); }, []);
  const a = new Date(d + "T" + t1), b = new Date(d + "T" + t2), ok = !isNaN(a) && !isNaN(b) && b > a;
  useEffect(() => {
    if (!items || !ok) return; let live = true; setBusy(true);
    Promise.all(items.map((i) => supabase.rpc("stok_tersedia", { p_item: i.id, p_mulai: a.toISOString(), p_selesai: b.toISOString() }).then((x) => [i.id, x.data ?? 0]))).then((rows) => { if (live) { setRes(Object.fromEntries(rows)); setBusy(false); } });
    return () => { live = false; };
  }, [items, d, t1, t2]);
  const link = (i) => "/ajukan?item=" + i.id + "&tgl=" + d + "&dari=" + t1 + "&sampai=" + t2;
  const pinjam = (i) => r.push(user ? link(i) : "/login?next=" + encodeURIComponent(link(i)));
  const list = (items || []).filter((i) => !only || (res[i.id] ?? 0) > 0), free = (items || []).filter((i) => (res[i.id] ?? 0) > 0).length;
  const lbl = new Date(d + "T00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return (<main className="mx-auto max-w-6xl px-4 py-10">
    <Head t="Cek Jadwal" p="Pilih tanggal dan jam untuk melihat barang apa saja yang tersedia." />
    <section className={CARD}>
      <p className="mb-3 text-sm font-semibold">Pilih tanggal</p>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">{[...Array(14)].map((_, n) => { const x = hari(n), k = ymd(x); return <button key={k} onClick={() => setD(k)} className={"flex w-16 flex-none flex-col items-center rounded-xl border py-2 transition " + (d === k ? "border-transparent bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-600/25" : "border-slate-200 bg-white hover:bg-blue-50")}><span className={"text-xs " + (d === k ? "text-blue-100" : "text-slate-500")}>{n === 0 ? "Hari ini" : x.toLocaleDateString("id-ID", { weekday: "short" })}</span><span className="text-xl font-extrabold">{x.getDate()}</span><span className={"text-xs " + (d === k ? "text-blue-100" : "text-slate-500")}>{x.toLocaleDateString("id-ID", { month: "short" })}</span></button>; })}</div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2"><label className="mb-1.5 block text-sm font-semibold">Atau pilih tanggal lain</label><input type="date" min={ymd(new Date())} value={d} onChange={(e) => e.target.value && setD(e.target.value)} className={IN + " min-w-0"} /></div>
        <div><label className="mb-1.5 block text-sm font-semibold">Dari jam</label><input type="time" value={t1} onChange={(e) => setT1(e.target.value)} className={IN + " min-w-0"} /></div>
        <div><label className="mb-1.5 block text-sm font-semibold">Sampai jam</label><input type="time" value={t2} onChange={(e) => setT2(e.target.value)} className={IN + " min-w-0"} /></div></div>
      <div className="mt-3 flex flex-wrap items-center gap-2"><button onClick={() => { setT1("08:00"); setT2("17:00"); }} className="rounded-full border border-slate-200 px-3.5 py-1 text-sm font-semibold text-slate-600 hover:bg-blue-50">Jam kerja</button><button onClick={() => { setT1("00:00"); setT2("23:59"); }} className="rounded-full border border-slate-200 px-3.5 py-1 text-sm font-semibold text-slate-600 hover:bg-blue-50">Seharian</button>
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-medium"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} className="h-4 w-4 accent-blue-600" />Hanya yang tersedia</label></div></section>
    <p className="mb-4 mt-6 flex items-center gap-2 text-sm text-slate-600"><CalendarSearch size={18} className="text-blue-600" />{ok ? <span><b>{lbl}</b>, {t1}–{t2}: {busy ? "memeriksa..." : free + " dari " + (items?.length || 0) + " barang tersedia"}</span> : "Jam sampai harus setelah jam dari."}</p>
    {items === null ? <p className="text-slate-500">Memuat...</p> : <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{list.map((i) => { const s = res[i.id] ?? 0, st = !ok || busy ? ["Memeriksa", "bg-slate-100 text-slate-500"] : s <= 0 ? ["Penuh", "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200"] : s < i.stok ? ["Terbatas", "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200"] : ["Tersedia", "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"];
      return <div key={i.id} className={CARD + " flex items-center gap-4 !p-4"}><ItemImg item={i} className="aspect-square w-20 flex-none rounded-xl" />
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold leading-snug">{i.nama}</h3><span className={"rounded-full px-2.5 py-0.5 text-xs font-semibold " + st[1]}>{st[0]}</span></div>
          <p className="mt-0.5 text-sm text-slate-500">{ok && !busy ? s + " dari " + i.stok + " unit bisa dipinjam" : "Total " + i.stok + " unit"} • denda {rupiah(i.denda_per_hari)}/hari</p>
          {profile?.role !== "admin" && <button disabled={!ok || busy || s <= 0} onClick={() => pinjam(i)} className={bP + sm + " mt-2"}>Pinjam di jadwal ini</button>}</div></div>; })}
      {!list.length && <p className="col-span-full py-10 text-center text-slate-500">Tidak ada barang yang tersedia pada jadwal ini.</p>}</div>}
  </main>);
}
