-- Fix Existing Members with Wrong Role
-- Jalankan di Supabase SQL Editor

-- STEP 1: Lihat semua workspace_members
SELECT 
  w.title as workspace_name,
  p.email,
  p.name,
  wm.role as current_role,
  wm.created_at
FROM workspace_members wm
JOIN workspaces w ON wm.workspace_id = w.id
JOIN profiles p ON wm.user_id = p.id
ORDER BY wm.created_at DESC;

-- STEP 2: Update member yang bukan creator jadi 'member'
-- (Asumsi: hanya ada 1 owner per workspace, yaitu yang paling awal)

-- Untuk setiap workspace, owner adalah user yang paling awal join
-- Sisanya harus jadi 'member'

-- Option A: Manual fix (if you know the workspace and user)
-- UPDATE workspace_members
-- SET role = 'member'
-- WHERE workspace_id = 'YOUR_WORKSPACE_ID' 
-- AND user_id = 'INVITED_USER_ID';

-- Option B: Auto-fix semua workspace
-- Update semua member yang bukan "first member" jadi role='member'
WITH first_members AS (
  SELECT DISTINCT ON (workspace_id) 
    workspace_id, 
    user_id as owner_id
  FROM workspace_members
  ORDER BY workspace_id, created_at ASC
)
UPDATE workspace_members wm
SET role = 'member'
FROM first_members fm
WHERE wm.workspace_id = fm.workspace_id
  AND wm.user_id != fm.owner_id
  AND wm.role = 'owner';

-- STEP 3: Verifikasi hasil
SELECT 
  w.title as workspace_name,
  p.email,
  p.name,
  wm.role as new_role
FROM workspace_members wm
JOIN workspaces w ON wm.workspace_id = w.id
JOIN profiles p ON wm.user_id = p.id
ORDER BY w.title, wm.role DESC;

-- DONE! Sekarang hanya creator yang jadi owner, sisanya member.
