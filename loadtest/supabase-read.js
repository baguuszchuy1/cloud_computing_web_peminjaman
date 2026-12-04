// Uji beban ke DATABASE (Supabase) lewat API: 100 pengguna membaca katalog dan cek stok.
import http from "k6/http";
import { check, sleep } from "k6";
const URL = __ENV.SUPABASE_URL, KEY = __ENV.SUPABASE_KEY, ITEM = Number(__ENV.ITEM_ID || 1);
export const options = {
  stages: [{ duration: "20s", target: 100 }, { duration: "40s", target: 100 }, { duration: "10s", target: 0 }],
  thresholds: { http_req_failed: ["rate<0.02"], http_req_duration: ["p(95)<1500"] },
};
const H = { apikey: KEY, "Content-Type": "application/json" };
export default function () {
  const a = http.get(URL + "/rest/v1/item_stock?select=*&order=nama", { headers: H, tags: { api: "katalog" } });
  check(a, { "katalog 200": (r) => r.status === 200 });
  const m = new Date(Date.now() + 864e5), s = new Date(+m + 72e5);
  const b = http.post(URL + "/rest/v1/rpc/stok_tersedia", JSON.stringify({ p_item: ITEM, p_mulai: m.toISOString(), p_selesai: s.toISOString() }), { headers: H, tags: { api: "cek_stok" } });
  check(b, { "cek stok 200": (r) => r.status === 200 });
  sleep(Math.random() * 2 + 0.5);
}
