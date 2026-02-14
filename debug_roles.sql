-- DEBUGGING: Check Workspace Roles
-- Jalankan query ini di Supabase SQL Editor untuk cek role Anda

-- 1. Lihat semua workspace dan members
SELECT 
  w.id as workspace_id,
  w.title as workspace_name,
  w.created_at,
  wm.user_id,
  wm.role,
  p.name as user_name,
  p.email as user_email
FROM workspaces w
LEFT JOIN workspace_members wm ON w.id = wm.workspace_id
LEFT JOIN profiles p ON wm.user_id = p.id
ORDER BY w.created_at DESC;

-- 2. Cek apakah Anda ada di workspace_members
SELECT 
  wm.*,
  p.email,
  p.name
FROM workspace_members wm
JOIN profiles p ON wm.user_id = p.id
ORDER BY wm.created_at DESC;

-- 3. Cek trigger masih aktif
SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  proname as function_name,
  tgenabled as enabled
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgname = 'on_workspace_created';

-- 4. Lihat user ID Anda saat ini
SELECT auth.uid() as current_user_id;
