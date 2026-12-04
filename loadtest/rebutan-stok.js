// Uji KONKURENSI: 100 pengguna mengajukan barang yang SAMA di jam yang SAMA secara bersamaan.
// Hasil yang benar: jumlah "diterima" = stok barang uji, sisanya ditolak karena bentrok. Tidak boleh ada stok minus.
import http from "k6/http";
import { Counter } from "k6/metrics";
http.setResponseCallback(http.expectedStatuses(200, 201, 204, 400));

const URL = __ENV.SUPABASE_URL, KEY = __ENV.SUPABASE_KEY, EMAIL = __ENV.TEST_EMAIL, PASS = __ENV.TEST_PASSWORD, ITEM = Number(__ENV.ITEM_ID);
const diterima = new Counter("pengajuan_diterima"), bentrok = new Counter("pengajuan_ditolak_bentrok"), lain = new Counter("pengajuan_error_lain");
export const options = { scenarios: { rebutan: { executor: "shared-iterations", vus: 100, iterations: 100, maxDuration: "1m" } } };
export function setup() {
  const r = http.post(URL + "/auth/v1/token?grant_type=password", JSON.stringify({ email: EMAIL, password: PASS }), { headers: { apikey: KEY, "Content-Type": "application/json" } });
  if (r.status !== 200) throw new Error("Login akun uji gagal: " + r.body);
  return { token: r.json("access_token"), uid: r.json("user.id") };
}
export default function (d) {
  const m = new Date(Date.now() + 864e5); m.setUTCHours(3, 0, 0, 0);
  const body = { user_id: d.uid, item_id: ITEM, qty: 1, mulai: m.toISOString(), selesai: new Date(+m + 72e5).toISOString(), tujuan: "LOADTEST", status: "menunggu" };
  const r = http.post(URL + "/rest/v1/loans", JSON.stringify(body), { headers: { apikey: KEY, Authorization: "Bearer " + d.token, "Content-Type": "application/json", Prefer: "return=minimal" } });
  if (r.status === 201) diterima.add(1); else if (r.status === 400 && String(r.body).includes("Bentrok")) bentrok.add(1); else { lain.add(1); console.log(r.status + " " + r.body); }
}
export function teardown(d) {
  http.del(URL + "/rest/v1/loans?tujuan=eq.LOADTEST", null, { headers: { apikey: KEY, Authorization: "Bearer " + d.token } });
}
