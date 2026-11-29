"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { GraduationCap, LayoutGrid, CalendarSearch, CirclePlus, LayoutDashboard, ShieldCheck, Info } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./Auth";
import { bP, bG, bS, sm } from "../lib/ui";
export default function Nav() {
  const { user, profile } = useAuth(), r = useRouter(), p = usePathname();
  const role = !user ? [] : profile?.role === "admin" ? [["/admin", "Panel Admin", ShieldCheck]] : [["/ajukan", "Ajukan", CirclePlus], ["/dashboard", "Dashboard", LayoutDashboard]];
  const links = [["/", "Katalog", LayoutGrid], ["/jadwal", "Cek Jadwal", CalendarSearch], ...role, ["/informasi", "Informasi", Info]];
  return (<>
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 font-display text-lg font-extrabold"><span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-600/30"><GraduationCap size={20} /></span><span className="truncate">PinjamSekre</span></Link>
        <nav className="ml-4 hidden gap-1 md:flex">{links.map(([h, t]) => <Link key={h} href={h} className={"whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition " + (p === h ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-white")}>{t}</Link>)}</nav>
        <div className="ml-auto flex flex-none items-center gap-2">
          {user ? <><span className="hidden max-w-40 truncate text-sm font-semibold sm:block">{profile?.nama}</span><button className={bS + sm} onClick={async () => { await supabase.auth.signOut(); r.push("/"); }}>Keluar</button></> :
            <><Link href="/login" className={bG + sm}>Masuk</Link><Link href="/login?mode=daftar" className={bP + sm}>Daftar</Link></>}
        </div></div></header>
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"><div className="mx-auto grid max-w-md" style={{ gridTemplateColumns: "repeat(" + links.length + ",minmax(0,1fr))" }}>
      {links.map(([h, t, I]) => { const on = p === h; return <Link key={h} href={h} className={"flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition " + (on ? "text-blue-600" : "text-slate-500")}><span className={"grid h-7 w-12 place-items-center rounded-full transition " + (on ? "bg-blue-100" : "")}><I size={20} /></span><span className="max-w-full truncate px-1">{t}</span></Link>; })}</div></nav>
  </>);
}
