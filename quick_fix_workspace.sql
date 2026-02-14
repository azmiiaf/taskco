-- SIMPLE FIX: Allow Workspace Creation
-- Run this in Supabase SQL Editor

-- Step 1: Check current policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'workspaces';

-- Step 2: Drop the INSERT policy if it exists
DROP POLICY IF EXISTS "Users can create workspaces" ON workspaces;

-- Step 3: Create a simple, permissive INSERT policy
CREATE POLICY "Users can create workspaces" 
ON workspaces 
FOR INSERT 
WITH CHECK (true);

-- Step 4: Verify it was created
SELECT policyname, cmd, permissive, qual, with_check 
FROM pg_policies 
WHERE tablename = 'workspaces' AND cmd = 'INSERT';

-- DONE! Try creating a workspace again.
