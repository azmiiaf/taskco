-- FIX: Infinite Recursion in RLS Policies
-- Run this script in your Supabase SQL Editor

-- 1. Create a secure function to get user's workspaces (Bypasses RLS)
create or replace function get_user_workspace_ids()
returns setof uuid
language sql
security definer
set search_path = public
stable
as $$
  select workspace_id from workspace_members where user_id = auth.uid();
$$;

-- 2. Drop existing problematic policies
drop policy if exists "Workspaces visible to members" on workspaces;
drop policy if exists "Members visible to workspace members" on workspace_members;
drop policy if exists "Tasks visible to workspace members" on tasks;
drop policy if exists "Members can create tasks" on tasks;
drop policy if exists "Members can update tasks" on tasks;
drop policy if exists "Members can delete tasks" on tasks;
drop policy if exists "Comments visible to workspace members" on comments;
drop policy if exists "Members can create comments" on comments;

-- 3. Re-create policies using the secure function

-- Workspaces
create policy "Workspaces visible to members" on workspaces for select using (
  id in (select get_user_workspace_ids())
);

-- Workspace Members (The one that caused recursion)
create policy "Members visible to workspace members" on workspace_members for select using (
  workspace_id in (select get_user_workspace_ids())
);

-- Tasks
create policy "Tasks visible to workspace members" on tasks for select using (
  workspace_id in (select get_user_workspace_ids())
);

create policy "Members can create tasks" on tasks for insert with check (
  workspace_id in (select get_user_workspace_ids())
);

create policy "Members can update tasks" on tasks for update using (
  workspace_id in (select get_user_workspace_ids())
);

create policy "Members can delete tasks" on tasks for delete using (
  workspace_id in (select get_user_workspace_ids())
);

-- Comments
create policy "Comments visible to workspace members" on comments for select using (
  task_id in (select id from tasks where workspace_id in (select get_user_workspace_ids()))
);

create policy "Members can create comments" on comments for insert with check (
  task_id in (select id from tasks where workspace_id in (select get_user_workspace_ids()))
);
