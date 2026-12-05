"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle, Minus, Plus, Clock3, MapPin } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useGuard } from "./Auth";
import { Head } from "./Bits";
import ItemImg from "./ItemImg";
import { SEKRE, SYARAT } from "../lib/info";
import { bP, CARD, IN, ymd, hm, rupiah, fdt, durasi } from "../lib/ui";

const lbl = "mb-1.5 block text-sm font-semibold";
const I2 = IN + " min-w-0";
const dt = (d, t) => new Date(d + "T" + t);

const Sec = ({ n, t, children }) => (
  <section className={CARD}>
    <h2 className="mb-4 font-display text-lg font-bold">{n}. {t}</h2>
    {children}
  </section>
);

export default function Ajukan() {
  const { user, profile } = useGuard("mahasiswa");
  const r = useRouter();
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [cek, setCek] = useState(null);

  const [f, setF] = useState(() => {
    const s = new Date();
    s.setMinutes(0, 0, 0);
    s.setHours(s.getHours() + 1);
    const e = new Date(+s + 72e5);
    return {
      item_id: "",
      qty: 1,
      d1: ymd(s),
      t1: hm(s),
      d2: ymd(e),
      t2: hm(e),
      tujuan: "",
      nama: "",
      nim: "",
      wa: "",
      setuju: false,
    };
  });

  useEffect(() => {
    supabase.from("item_stock").select("*").order("nama").then(({ data }) => {
      setItems(data || []);
      const p = new URLSearchParams(location.search);
      const id = p.get("item");
      const tg = p.get("tgl");
      setF((x) => ({
        ...x,
        item_id: id || (data && data[0] ? String(data[0].id) : ""),
        ...(tg ? { d1: tg, d2: tg, t1: p.get("dari") || x.t1, t2: p.get("sampai") || x.t2 } : {}),
      }));
    });
  }, []);

  useEffect(() => {
    if (profile) {
      setF((x) => ({
        ...x,
        nama: x.nama || profile.nama || "",
        nim: x.nim || profile.nim || "",
        wa: x.wa || (typeof localStorage !== "undefined" && localStorage.getItem("pk_wa")) || "",
      }));
    }
  }, [profile]);

  const set = (k) => (e) => {
    const val = e.target.value;
    setF((prev) => ({ ...prev, [k]: val }));
  };

  const it = items.find((i) => String(i.id) === String(f.item_id));
  const a = dt(f.d1, f.t1);
  const b = dt(f.d2, f.t2);
  const ok = !isNaN(a) && !isNaN(b) && b > a;

  const chip = (h) => {
    const e = new Date(+a + h * 36e5);
    setF((prev) => ({ ...prev, d2: ymd(e), t2: hm(e) }));
  };

  useEffect(() => {
    if (!it || !ok || !user) {
      setCek(null);
      return;
    }
    let live = true;
    Promise.all([
      supabase.rpc("stok_tersedia", { p_item: it.id, p_mulai: a.toISOString(), p_selesai: b.toISOString() }),
      supabase
        .from("loans")
        .select("mulai,selesai,status")
        .eq("user_id", user.id)
        .eq("item_id", it.id)
        .in("status", ["menunggu", "disetujui"])
        .lt("mulai", b.toISOString())
        .gt("selesai", a.toISOString()),
    ]).then(([s, o]) => {
      if (live) setCek({ sisa: s.data ?? 0, own: o.data || [] });
    });
    return () => {
      live = false;
    };
  }, [it?.id, f.d1, f.t1, f.d2, f.t2, user]);

  const q = parseInt(f.qty) || 0;
  const kurang = cek && q > cek.sisa;
  const dobel = cek && cek.own.length > 0;

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!f.nama.trim() || !f.nim.trim()) return setErr("Nama dan NIM wajib diisi.");
    if (!/^[0-9+\-\s]{9,16}$/.test(f.wa.trim())) return setErr("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    if (!it || q < 1 || !f.tujuan.trim()) return setErr("Lengkapi barang, jumlah, dan tujuan peminjaman.");
    if (!ok) return setErr("Waktu kembali harus setelah waktu pinjam.");
    if (a < new Date(Date.now() - 6e5)) return setErr("Waktu pinjam tidak boleh di masa lalu.");
    if (dobel) return setErr("Kamu sudah punya pengajuan barang ini pada waktu yang bersinggungan.");
    if (kurang) return setErr("Bentrok jadwal: hanya " + cek.sisa + " unit tersedia pada waktu tersebut.");
    if (!f.setuju) return setErr("Centang persetujuan syarat dan ketentuan terlebih dahulu.");

    setBusy(true);
    const { error } = await supabase.from("loans").insert({
      user_id: user.id,
      item_id: it.id,
      qty: q,
      mulai: a.toISOString(),
      selesai: b.toISOString(),
      tujuan: f.tujuan.trim(),
      nama_peminjam: f.nama.trim(),
      nim_peminjam: f.nim.trim(),
      no_wa: f.wa.trim(),
      setuju_syarat: true,
    });
    setBusy(false);

    if (error) return setErr(error.message);
    try {
      localStorage.setItem("pk_wa", f.wa.trim());
    } catch (x) {}
    r.push("/dashboard");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Head t="Ajukan Peminjaman" p="Lengkapi data, pilih barang, dan tentukan waktunya. Bentrok jadwal dicek otomatis." />
      <form onSubmit={submit} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Sec n="1" t="Data peminjam">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={lbl}>Nama lengkap</label>
                <input className={I2} value={f.nama} onChange={set("nama")} />
              </div>
              <div>
                <label className={lbl}>NIM</label>
                <input className={I2} value={f.nim} onChange={set("nim")} inputMode="numeric" />
              </div>
              <div className="sm:col-span-2">
                <label className={lbl}>No. WhatsApp</label>
                <input className={I2} value={f.wa} onChange={set("wa")} inputMode="tel" placeholder="Contoh: 081234567890" />
                <p className="mt-1 text-xs text-slate-500">Dipakai admin untuk menghubungi kamu terkait peminjaman.</p>
              </div>
            </div>
          </Sec>

          <Sec n="2" t="Pilih barang">
            <div className="grid max-h-72 grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3">
              {items.map((i) => (
                <button
                  type="button"
                  key={i.id}
                  onClick={() => setF((prev) => ({ ...prev, item_id: String(i.id) }))}
                  className={
                    "min-w-0 overflow-hidden rounded-xl border-2 text-left transition " +
                    (String(i.id) === String(f.item_id)
                      ? "border-blue-600 ring-4 ring-blue-100"
                      : "border-slate-200 hover:border-blue-300")
                  }
                >
                  <ItemImg item={i} className="aspect-square" />
                  <div className="p-2.5">
                    <p className="text-sm font-semibold leading-tight">{i.nama}</p>
                    <p className="text-xs text-slate-500">Stok {i.stok}</p>
                  </div>
                </button>
              ))}
            </div>
          </Sec>

          <Sec n="3" t="Atur waktu dan jumlah">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={lbl}>Mulai pinjam</label>
                <div className="flex gap-2">
                  <input type="date" className={I2} value={f.d1} onChange={set("d1")} />
                  <input type="time" className={I2 + " !w-28 flex-none"} value={f.t1} onChange={set("t1")} />
                </div>
              </div>
              <div>
                <label className={lbl}>Waktu kembali</label>
                <div className="flex gap-2">
                  <input type="date" className={I2} value={f.d2} min={f.d1} onChange={set("d2")} />
                  <input type="time" className={I2 + " !w-28 flex-none"} value={f.t2} onChange={set("t2")} />
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-500">Durasi cepat:</span>
              {[
                ["2 jam", 2],
                ["4 jam", 4],
                ["1 hari", 24],
                ["3 hari", 72],
              ].map(([t, h]) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => chip(h)}
                  className="rounded-full border border-slate-200 px-3.5 py-1 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                >
                  {t}
                </button>
              ))}
            </div>

            <label className={lbl + " mt-5"}>Jumlah unit</label>
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setF((prev) => ({ ...prev, qty: Math.max(1, (parseInt(prev.qty) || 1) - 1) }))}
                className="p-3 text-slate-600 hover:text-blue-700"
              >
                <Minus size={18} />
              </button>
              <input
                type="number"
                min="1"
                value={f.qty}
                onChange={set("qty")}
                className="w-16 border-x border-slate-200 py-2 text-center font-semibold outline-none"
              />
              <button
                type="button"
                onClick={() => setF((prev) => ({ ...prev, qty: (parseInt(prev.qty) || 0) + 1 }))}
                className="p-3 text-slate-600 hover:text-blue-700"
              >
                <Plus size={18} />
              </button>
            </div>
          </Sec>

          <Sec n="4" t="Tujuan peminjaman">
            <textarea
              rows="3"
              className={I2}
              value={f.tujuan}
              onChange={set("tujuan")}
              placeholder="Contoh: seminar proposal, kegiatan himpunan, rapat angkatan"
            />
          </Sec>

          <Sec n="5" t="Persetujuan">
            <details className="rounded-xl bg-slate-50 p-4 text-sm">
              <summary className="cursor-pointer font-semibold text-blue-700">Baca syarat dan ketentuan</summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-700">
                {SYARAT.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </details>
            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={f.setuju}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setF((prev) => ({ ...prev, setuju: checked }));
                }}
                className="mt-0.5 h-5 w-5 flex-none accent-blue-600"
              />
              <span>
                Saya telah membaca dan menyetujui{" "}
                <Link href="/informasi#syarat" target="_blank" className="font-semibold text-blue-700 underline">
                  syarat dan ketentuan
                </Link>{" "}
                peminjaman, serta menyatakan data yang saya isi benar.
              </span>
            </label>
          </Sec>
        </div>

        <aside className={CARD + " min-w-0 space-y-4 lg:sticky lg:top-24"}>
          {it && (
            <>
              <ItemImg item={it} className="aspect-square rounded-xl" />
              <h3 className="text-lg font-bold">{it.nama}</h3>
            </>
          )}
          <dl className="space-y-2 text-sm">
            {[
              ["Mulai", ok ? fdt(a) : "-"],
              ["Kembali", ok ? fdt(b) : "-"],
              ["Durasi", ok ? durasi(a, b) : "-"],
              ["Jumlah", q + " unit"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {!ok && (
            <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-800">
              <Clock3 size={18} className="flex-none" />
              Waktu kembali harus setelah waktu pinjam.
            </p>
          )}
          {cek && !dobel && !kurang && (
            <p className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 size={18} className="flex-none" />
              Tersedia: {cek.sisa} unit pada waktu ini.
            </p>
          )}
          {cek && kurang && (
            <p className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">
              <AlertTriangle size={18} className="flex-none" />
              Bentrok jadwal. Pada waktu ini hanya {cek.sisa} unit tersedia. Kurangi jumlah atau ganti waktu.
            </p>
          )}
          {dobel && (
            <p className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">
              <AlertTriangle size={18} className="flex-none" />
              Kamu sudah punya pengajuan barang ini pada waktu yang bersinggungan ({fdt(cek.own[0].mulai)}).
            </p>
          )}
          {it && (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              Jika terlambat mengembalikan, denda <b>{rupiah(it.denda_per_hari)}</b> per hari per unit (dibulatkan ke atas).
            </p>
          )}
          <p className="flex gap-2 rounded-xl bg-blue-50 p-3 text-xs text-blue-900">
            <MapPin size={16} className="mt-0.5 flex-none" />
            <span>
              Ambil dan kembalikan di <b>{SEKRE.nama}</b>. {SEKRE.jam}.
            </span>
          </p>
          <p className="min-h-5 text-sm font-semibold text-rose-600">{err}</p>
          <button disabled={busy || kurang || dobel || !ok} className={bP + " w-full py-3"}>
            {busy ? "Mengirim..." : "Kirim pengajuan"}
          </button>
        </aside>
      </form>
    </main>
  );
}