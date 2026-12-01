-- Bucket peribadi. Laluan: {pesanan_id}/{uuid}.{ext}
-- Upload tetamu melalui signed upload URL yang dijana server (service role).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gambar-majlis', 'gambar-majlis', false, 104857600, -- 100MB (video Premium); had imej disemak di server
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime']
);

create policy gambar_majlis_admin_baca on storage.objects
  for select to authenticated using (bucket_id = 'gambar-majlis' and eh_admin());
create policy gambar_majlis_admin_padam on storage.objects
  for delete to authenticated using (bucket_id = 'gambar-majlis' and eh_admin());
