"use client";
import Link from "next/link";
import { MapPin, Clock, MessageCircle, Mail, ShieldCheck, ExternalLink } from "lucide-react";
import { Head } from "./Bits";
import { SEKRE, ADMIN, SYARAT, adaWa, waLink } from "../lib/info";
import { CARD, bP, bS } from "../lib/ui";
const Row = ({ I, children }) => <div className="flex gap-3 text-sm"><I size={18} className="mt-0.5 flex-none text-blue-600" /><div className="min-w-0 break-words text-slate-700">{children}</div></div>;
export default function Informasi() {
  return (<main className="mx-auto max-w-6xl px-4 py-10">
    <Head t="Informasi" p="Lokasi pengambilan, kontak admin, serta syarat dan ketentuan peminjaman." />
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <section className={CARD}><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white"><MapPin size={18} /></span>Alamat sekretariat</h2>
        <p className="mb-1 text-sm font-semibold">Tempat mengambil dan mengembalikan barang</p>
        <div className="space-y-3"><Row I={MapPin}><b>{SEKRE.nama}</b><br />{SEKRE.alamat}</Row><Row I={Clock}>{SEKRE.jam}</Row></div>
        <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">{SEKRE.catatan}</p>
        {SEKRE.maps && <a href={SEKRE.maps} target="_blank" rel="noreferrer" className={bS + " mt-4"}><ExternalLink size={16} />Buka di Google Maps</a>}</section>
      <section className={CARD}><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white"><MessageCircle size={18} /></span>Kontak admin</h2>
        <div className="space-y-3"><Row I={ShieldCheck}><b>{ADMIN.nama}</b></Row><Row I={MessageCircle}>WhatsApp: {ADMIN.wa}</Row><Row I={Mail}>{ADMIN.email}</Row></div>
        <p className="mt-4 text-sm text-slate-500">Hubungi admin untuk pertanyaan stok, perubahan jadwal, atau pembayaran denda.</p>
        {adaWa && <a href={waLink(ADMIN.wa)} target="_blank" rel="noreferrer" className={bP + " mt-4"}><MessageCircle size={16} />Chat WhatsApp</a>}</section></div>
    <section id="syarat" className={CARD + " mt-5 scroll-mt-24"}><h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-white"><ShieldCheck size={18} /></span>Syarat dan ketentuan</h2>
      <ol className="space-y-3">{SYARAT.map((s, n) => <li key={n} className="flex gap-3 text-sm text-slate-700"><span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{n + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol>
      <Link href="/ajukan" className={bP + " mt-6"}>Ajukan peminjaman</Link></section>
  </main>);
}
