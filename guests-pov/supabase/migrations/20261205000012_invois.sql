-- Invois rasmi: nombor berturutan setiap tahun (INV-YYYY-NNNN), diberi AUTOMATIK bila pesanan dibayar
-- (status 'aktif'/'tamat' dengan dibayar_pada; disahkan admin) dan TIDAK boleh diubah selepas itu (rekod cukai).
-- Maklumat perniagaan untuk kepala invois disimpan dalam tetapan_bayaran.

alter table pesanan
  add column no_invois text unique,
  add column invois_pada timestamptz;

create table kiraan_invois (
  tahun int primary key,
  akhir int not null default 0
);
alter table kiraan_invois enable row level security;
-- Tiada akses terus: hanya fungsi pencetus (security definer) & service_role.
revoke all on kiraan_invois from public, anon, authenticated;
grant all on kiraan_invois to service_role;

create function beri_no_invois() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_pada timestamptz;
  v_tahun int;
  v_no int;
begin
  if tg_op = 'UPDATE' and old.no_invois is not null then
    -- Nombor & tarikh invois kekal selama-lamanya.
    new.no_invois := old.no_invois;
    new.invois_pada := old.invois_pada;
    return new;
  end if;
  if new.status in ('aktif', 'tamat') and new.dibayar_pada is not null and new.no_invois is null then
    v_pada := coalesce(new.dibayar_pada, now());
    v_tahun := extract(year from v_pada at time zone 'Asia/Kuala_Lumpur')::int;
    insert into kiraan_invois as k (tahun, akhir) values (v_tahun, 1)
      on conflict (tahun) do update set akhir = k.akhir + 1
      returning akhir into v_no;
    new.no_invois := format('INV-%s-%s', v_tahun, lpad(v_no::text, 4, '0'));
    new.invois_pada := v_pada;
  end if;
  return new;
end $$;
revoke all on function beri_no_invois() from public, anon, authenticated;

create trigger pesanan_beri_no_invois
  before insert or update on pesanan
  for each row execute function beri_no_invois();

-- Isi pesanan yang sudah dibayar (aktif/tamat), ikut susunan tarikh bayaran.
do $$
declare r record;
begin
  for r in select id from pesanan
           where status in ('aktif', 'tamat') and dibayar_pada is not null and no_invois is null
           order by dibayar_pada, kod_rujukan
  loop
    update pesanan set invois_pada = null where id = r.id; -- pencetus memberi nombor
  end loop;
end $$;

alter table tetapan_bayaran
  add column nama_perniagaan text not null default 'Guest''s POV',
  add column no_ssm text not null default '',
  add column alamat text not null default '',
  add column emel text not null default '',
  add column telefon text not null default '',
  add column nota_cukai text not null default '';
