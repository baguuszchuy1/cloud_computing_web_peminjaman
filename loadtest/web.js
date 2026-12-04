// Uji beban ke WEBSITE: 100 pengguna virtual membuka beberapa halaman.
// Jalankan: lihat PANDUAN di README (bagian Uji Komputasi Awan).
import http from "k6/http";
import { check, sleep } from "k6";
const BASE = __ENV.BASE_URL || "http://host.docker.internal:8080";
export const options = {
  stages: [{ duration: "30s", target: 100 }, { duration: "1m", target: 100 }, { duration: "15s", target: 0 }],
  thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<1000"] },
};
export default function () {
  for (const p of ["/", "/jadwal", "/informasi", "/api/health"]) {
    const r = http.get(BASE + p, { tags: { halaman: p } });
    check(r, { ["status 200 " + p]: (x) => x.status === 200 });
    sleep(Math.random() * 2 + 0.5);
  }
}
