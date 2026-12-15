-- قسم الصنف في مخزون العيادة: العصب، الحشوات، التقويم، الأطفال، الجراحة، التركيبات، عامة
-- نفّذ هذا الملف مرة واحدة من SQL Editor في Supabase

alter table public.clinic_inventory
  add column if not exists section text;

notify pgrst, 'reload schema';
