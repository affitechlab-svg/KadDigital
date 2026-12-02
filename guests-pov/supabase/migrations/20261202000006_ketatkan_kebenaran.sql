-- Supabase memberi kebenaran LALAI (default privileges) kepada anon & authenticated untuk setiap
-- jadual/fungsi baharu dalam skema public. `revoke ... from public` dalam migrasi 0003 TIDAK membuang
-- geran eksplisit itu, jadi anon boleh memanggil simpan_gambar/semak_had_kadar terus melalui
-- /rest/v1/rpc (memintas semakan storan & saiz di route server). Migrasi ini menutupnya.

-- 1. Jadual: buang semua, kemudian beri semula hanya yang diperlukan (RLS kekal lapisan kedua).
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select on pakej to anon, authenticated;
grant select on profil to authenticated;
grant select, insert, update, delete on pesanan, gambar to authenticated;
grant usage on sequence pesanan_no_seq to authenticated;

-- 2. Fungsi dalaman: service_role sahaja.
revoke execute on function simpan_gambar(text, text, text, jsonb) from anon, authenticated;
revoke execute on function semak_had_kadar(text, integer, integer) from anon, authenticated;
grant execute on function simpan_gambar(text, text, text, jsonb) to service_role;
grant execute on function semak_had_kadar(text, integer, integer) to service_role;

-- eh_admin() digunakan dalam polisi RLS — mesti boleh dipanggil oleh peranan yang membuat kueri.
grant execute on function eh_admin() to anon, authenticated;

-- 3. Objek baharu pada masa depan: jangan beri apa-apa secara automatik.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated, public;
