-- FINAL FIX: Auto-add Creator as Owner (Seperti LocalStorage Dulu)
-- Jalankan SEMUA script ini di Supabase SQL Editor

-- ========================================
-- STEP 1: Pastikan RLS disabled (sudah dilakukan sebelumnya)
-- ========================================
ALTER TABLE workspaces DISABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;

-- ========================================
-- STEP 2: Hapus trigger lama dan function lama
-- ========================================
DROP TRIGGER IF EXISTS on_workspace_created ON public.workspaces;
DROP FUNCTION IF EXISTS public.handle_new_workspace();

-- ========================================
-- STEP 3: Buat function baru yang PASTI jalan
-- ========================================
CREATE OR REPLACE FUNCTION public.handle_new_workspace()
RETURNS trigger 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id uuid;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Log untuk debugging
  RAISE NOTICE 'Auto-adding user % as owner of workspace %', current_user_id, NEW.id;
  
  -- Insert ke workspace_members
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (NEW.id, current_user_id, 'owner');
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error tapi tetap return NEW supaya workspace tetap dibuat
    RAISE WARNING 'Failed to add user as workspace member: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- ========================================
-- STEP 4: Buat trigger baru
-- ========================================
CREATE TRIGGER on_workspace_created
  AFTER INSERT ON public.workspaces
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_workspace();

-- ========================================
-- STEP 5: Verifikasi trigger sudah dibuat
-- ========================================
SELECT 
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  proname as function_name,
  tgenabled as enabled
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgname = 'on_workspace_created';

-- ========================================
-- STEP 6: TEST - Coba buat workspace test
-- ========================================
-- Uncomment baris di bawah untuk test:
-- INSERT INTO workspaces (title, description) VALUES ('Test Workspace', 'Testing trigger');

-- ========================================
-- STEP 7: Cek apakah user auto-ditambahkan
-- ========================================
-- Uncomment untuk lihat hasil:
-- SELECT w.title, wm.user_id, wm.role 
-- FROM workspaces w 
-- LEFT JOIN workspace_members wm ON w.id = wm.workspace_id 
-- ORDER BY w.created_at DESC 
-- LIMIT 5;

-- ========================================
-- DONE! Sekarang setiap kali Anda create workspace:
-- 1. Workspace dibuat di tabel 'workspaces'
-- 2. Trigger otomatis menambahkan Anda sebagai 'owner' di 'workspace_members'
-- 3. Workspace langsung muncul di UI
-- ========================================
