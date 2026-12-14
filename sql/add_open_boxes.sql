-- عدد العلب المفتوحة في مخزون العيادة
-- نفّذ هذا الملف مرة واحدة من SQL Editor في Supabase

alter table public.clinic_inventory
  add column if not exists open_boxes integer not null default 0;

notify pgrst, 'reload schema';
