-- Barang uji tersembunyi untuk pengujian konkurensi (stok 5, tidak tampil di katalog).
insert into items (nama, kategori, stok, kondisi, denda_per_hari, aktif) values ('Barang Uji Beban', 'Uji', 5, 'Baik', 0, false) returning id;

-- Bersihkan setelah selesai menguji:
-- delete from loans where tujuan = 'LOADTEST';
-- delete from items where nama = 'Barang Uji Beban';
