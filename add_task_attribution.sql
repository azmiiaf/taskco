-- Enable Task Attribution (Track who created the task)

-- 1. Add created_by column to tasks table
ALTER TABLE tasks ADD COLUMN created_by uuid REFERENCES profiles(id);

-- 2. Update RLS policies to allow reading the creator information
-- (Assuming profiles are already visible to workspace members)

-- 3. (Optional) Set existing tasks' creator to the workspace owner
UPDATE tasks t 
SET created_by = wm.user_id 
FROM workspace_members wm 
WHERE t.workspace_id = wm.workspace_id 
AND wm.role = 'owner'
AND t.created_by IS NULL;
