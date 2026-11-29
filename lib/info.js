// UBAH DATA DI SINI. Dipakai di halaman Informasi, beranda, dashboard, dan formulir pengajuan.
export const SEKRE = {
  nama: "Sekretariat Program Studi Pendidikan Komputer",
  alamat: "Jl. Muara Pahu, Kampus Gunung Kelua, Kel. Gunung Kelua, Kec. Samarinda Ulu, Kota Samarinda, Kalimantan Timur 75242, Ruang Sekre Pendidikan Komputer",
  jam: "Senin – Jumat, 08.00 – 16.00 WIB",
  catatan: "Barang diambil dan dikembalikan langsung ke sekretariat pada jam layanan. Bawa kartu mahasiswa saat mengambil barang.",
  maps: "https://maps.app.goo.gl/RVUwpopUCCWFrdZ18", // opsional: tempel link Google Maps, contoh https://maps.app.goo.gl/RVUwpopUCCWFrdZ18
};
export const ADMIN = { nama: "Bagus", wa: "085754027322", email: "bagusjr225@gmail.com" };
export const SYARAT = [
  "Peminjam harus mengisi formulir pengajuan dengan data yang benar dan lengkap.",
  "Peminjaman harus menunggu persetujuan admin sebelum barang atau ruangan digunakan.",
  "Barang harus dikembalikan sesuai tanggal dan waktu yang telah disepakati.",
  "Peminjam bertanggung jawab menjaga barang selama masa peminjaman.",
  "Keterlambatan pengembalian dikenakan denda sesuai tarif per hari yang tertera pada barang.",
];
export const adaWa = /\d{9,}/.test(ADMIN.wa);
export const waLink = (n) => "https://wa.me/qr/Y4Z3RKB5DXDUB1" + String(n || "").replace(/\D/g, "").replace(/^0/, "62");
