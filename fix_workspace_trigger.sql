-- FIX: Auto-add user as owner when creating workspace
-- Run this in Supabase SQL Editor

-- 1. Check if trigger exists
SELECT tgname, tgrelid::regclass, tgfoid::regproc 
FROM pg_trigger 
WHERE tgname = 'on_workspace_created';

-- 2. Drop and recreate the trigger function with proper error handling
DROP TRIGGER IF EXISTS on_workspace_created ON public.workspaces;
DROP FUNCTION IF EXISTS public.handle_new_workspace();

-- 3. Create the function
CREATE OR REPLACE FUNCTION public.handle_new_workspace()
RETURNS trigger AS $$
BEGIN
  -- Add the creator as owner in workspace_members
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (NEW.id, auth.uid(), 'owner');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Create the trigger
CREATE TRIGGER on_workspace_created
  AFTER INSERT ON public.workspaces
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_workspace();

-- 5. Verify trigger was created
SELECT tgname, tgrelid::regclass, proname 
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgname = 'on_workspace_created';

-- 6. MANUAL FIX for existing workspace: Add yourself as member
-- Find your user_id first:
SELECT id, email, name FROM profiles;

-- Then add yourself to the workspace you just created
-- Replace YOUR_USER_ID and WORKSPACE_ID with actual values from previous query
-- INSERT INTO workspace_members (workspace_id, user_id, role)
-- VALUES ('972c5d20-7b76-46d0-a4e6-d1a47a261e82', 'YOUR_USER_ID', 'owner');

-- DONE! After running this, refresh your app and the workspace should appear.
