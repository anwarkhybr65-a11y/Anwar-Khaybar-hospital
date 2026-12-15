-- قسم الصنف في المستلزمات الخارجية: العصب، الحشوات، التقويم، الأطفال، الجراحة، التركيبات، عامة
-- نفّذ هذا الملف مرة واحدة من SQL Editor في Supabase

alter table public.external_supplies
  add column if not exists section text not null default 'general';

notify pgrst, 'reload schema';
