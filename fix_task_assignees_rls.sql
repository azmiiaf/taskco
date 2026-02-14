-- Fix untuk RLS policies pada task_assignees
-- Masalah: Table task_assignees tidak punya RLS policies, sehingga insert/delete gagal

-- Enable RLS untuk task_assignees (jika belum)
ALTER TABLE task_assignees ENABLE ROW LEVEL SECURITY;

-- Policy untuk SELECT task_assignees
CREATE POLICY "Task assignees visible to workspace members" 
ON task_assignees FOR SELECT 
USING (
  task_id IN (
    SELECT id FROM tasks WHERE workspace_id IN (SELECT get_user_workspace_ids())
  )
);

-- Policy untuk INSERT task_assignees (untuk assign members)
CREATE POLICY "Members can assign tasks" 
ON task_assignees FOR INSERT 
WITH CHECK (
  task_id IN (
    SELECT id FROM tasks WHERE workspace_id IN (SELECT get_user_workspace_ids())
  )
);

-- Policy untuk DELETE task_assignees (untuk unassign members)
CREATE POLICY "Members can unassign tasks" 
ON task_assignees FOR DELETE 
USING (
  task_id IN (
    SELECT id FROM tasks WHERE workspace_id IN (SELECT get_user_workspace_ids())
  )
);

-- Catatan: Jalankan SQL ini di Supabase SQL Editor!
