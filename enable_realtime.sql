-- Enable Realtime (Postgres Replication) for TaskCo Tables

-- 1. Enable replication for the public publication
-- Note: This is required for Supabase Realtime to track changes

-- Enable Realtime for workspaces
alter table workspaces replica identity full;
alter publication supabase_realtime add table workspaces;

-- Enable Realtime for workspace_members
alter table workspace_members replica identity full;
alter publication supabase_realtime add table workspace_members;

-- Enable Realtime for tasks
alter table tasks replica identity full;
alter publication supabase_realtime add table tasks;

-- Enable Realtime for task_assignees
alter table task_assignees replica identity full;
alter publication supabase_realtime add table task_assignees;

-- Enable Realtime for comments
alter table comments replica identity full;
alter publication supabase_realtime add table comments;

-- Verification query
-- select * from pg_publication_tables where pubname = 'supabase_realtime';
