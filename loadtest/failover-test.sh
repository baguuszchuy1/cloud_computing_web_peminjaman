#!/usr/bin/env bash
# Uji failover: matikan server satu per satu dan lihat apakah website tetap menjawab.
# Jalankan dari folder proyek:  bash loadtest/failover-test.sh
URL=${1:-http://localhost:8080/api/health}
hit() { for _ in $(seq 1 "$1"); do r=$(curl -s -m 5 -w ' %{http_code}' "$URL"); s=$(echo "$r" | grep -o '"server":"[^"]*"' || echo '"server":"-"'); echo "  $s  status=$(echo "$r" | awk '{print $NF}')"; done; }
echo "== 1. Semua server hidup";          hit 9
echo "== 2. web2 dimatikan";              docker stop pinjamsekre-web2 >/dev/null; hit 9
echo "== 3. web2 dan web3 dimatikan";     docker stop pinjamsekre-web3 >/dev/null; hit 9
echo "== 4. Semua dihidupkan lagi";       docker start pinjamsekre-web2 pinjamsekre-web3 >/dev/null; echo "  menunggu server siap..."; sleep 25; hit 9
