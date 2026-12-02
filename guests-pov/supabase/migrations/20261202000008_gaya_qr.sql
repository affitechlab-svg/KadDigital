-- Corak QR kad: 'kotak' (klasik, lalai) atau 'bucu-lembut'. Dipilih oleh admin (Studio) atau customer (/kad).
alter table pesanan
  add column gaya_qr text not null default 'kotak'
  check (gaya_qr in ('kotak', 'bucu-lembut'));
-- Tiada objek baharu, jadi kebenaran sedia ada (0006) kekal. Lajur baharu ikut GRANT jadual.
