-- FIX ROLE: Update Workspace Creator to Owner
-- Jalankan di Supabase SQL Editor

-- STEP 1: Cek role saat ini
SELECT 
  w.title as workspace_name,
  wm.role as current_role,
  p.email as user_email,
  p.name as user_name
FROM workspaces w
JOIN workspace_members wm ON w.id = wm.workspace_id
JOIN profiles p ON wm.user_id = p.id
ORDER BY w.created_at DESC;

-- STEP 2: Update SEMUA workspace yang Anda buat jadi 'owner'
-- (Untuk user yang sedang login)
UPDATE workspace_members
SET role = 'owner'
WHERE user_id = auth.uid();

-- STEP 3: Verifikasi perubahan
SELECT 
  w.title as workspace_name,
  wm.role as new_role,
  p.email as user_email
FROM workspaces w
JOIN workspace_members wm ON w.id = wm.workspace_id
JOIN profiles p ON wm.user_id = p.id
WHERE wm.user_id = auth.uid()
ORDER BY w.created_at DESC;

-- DONE! Setelah ini, refresh aplikasi dan Anda akan jadi owner.
