-- Jalankan di Supabase SQL Editor (sekali saja), setelah 02-update.sql.
alter table loans
  add column if not exists nama_peminjam text,
  add column if not exists nim_peminjam text,
  add column if not exists no_wa text,
  add column if not exists setuju_syarat boolean not null default false;
