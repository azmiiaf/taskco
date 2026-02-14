-- COMPLETE FIX: RLS Policies for Workspace Creation
-- Run this ENTIRE script in your Supabase SQL Editor

-- 1. Create helper function (prevents infinite recursion)
create or replace function get_user_workspace_ids()
returns setof uuid
language sql
security definer
set search_path = public
stable
as $$
  select workspace_id from workspace_members where user_id = auth.uid();
$$;

-- 2. Drop all existing problematic policies
drop policy if exists "Workspaces visible to members" on workspaces;
drop policy if exists "Users can create workspaces" on workspaces;
drop policy if exists "Members visible to workspace members" on workspace_members;
drop policy if exists "Users can join workspaces" on workspace_members;
drop policy if exists "Tasks visible to workspace members" on tasks;
drop policy if exists "Members can create tasks" on tasks;
drop policy if exists "Members can update tasks" on tasks;
drop policy if exists "Members can delete tasks" on tasks;
drop policy if exists "Comments visible to workspace members" on comments;
drop policy if exists "Members can create comments" on comments;

-- 3. Create new, correct policies

-- === WORKSPACES ===
-- SELECT: Users can see workspaces they're members of
create policy "Workspaces visible to members" on workspaces 
  for select 
  using (
    id in (select get_user_workspace_ids())
  );

-- INSERT: Any authenticated user can create a workspace
create policy "Users can create workspaces" on workspaces 
  for insert 
  with check ( auth.uid() is not null );

-- UPDATE: Only members can update their workspaces
create policy "Members can update workspaces" on workspaces
  for update
  using (
    id in (select get_user_workspace_ids())
  );

-- DELETE: Only members can delete their workspaces
create policy "Members can delete workspaces" on workspaces
  for delete
  using (
    id in (select get_user_workspace_ids())
  );

-- === WORKSPACE_MEMBERS ===
-- SELECT: Users can see members of workspaces they belong to
create policy "Members visible to workspace members" on workspace_members 
  for select 
  using (
    workspace_id in (select get_user_workspace_ids())
  );

-- INSERT: Users can join workspaces (for themselves only)
create policy "Users can join workspaces" on workspace_members 
  for insert 
  with check ( user_id = auth.uid() );

-- DELETE: Users can leave workspaces (remove themselves)
create policy "Users can leave workspaces" on workspace_members
  for delete
  using ( user_id = auth.uid() );

-- === TASKS ===
-- SELECT: Users can see tasks in their workspaces
create policy "Tasks visible to workspace members" on tasks 
  for select 
  using (
    workspace_id in (select get_user_workspace_ids())
  );

-- INSERT: Users can create tasks in their workspaces
create policy "Members can create tasks" on tasks 
  for insert 
  with check (
    workspace_id in (select get_user_workspace_ids())
  );

-- UPDATE: Users can update tasks in their workspaces
create policy "Members can update tasks" on tasks 
  for update 
  using (
    workspace_id in (select get_user_workspace_ids())
  );

-- DELETE: Users can delete tasks in their workspaces
create policy "Members can delete tasks" on tasks 
  for delete 
  using (
    workspace_id in (select get_user_workspace_ids())
  );

-- === COMMENTS ===
-- SELECT: Users can see comments on tasks in their workspaces
create policy "Comments visible to workspace members" on comments 
  for select 
  using (
    task_id in (
      select id from tasks 
      where workspace_id in (select get_user_workspace_ids())
    )
  );

-- INSERT: Users can create comments on tasks in their workspaces
create policy "Members can create comments" on comments 
  for insert 
  with check (
    task_id in (
      select id from tasks 
      where workspace_id in (select get_user_workspace_ids())
    )
  );

-- DELETE: Users can delete their own comments
create policy "Users can delete own comments" on comments
  for delete
  using ( user_id = auth.uid() );

-- DONE! Your RLS policies are now fixed and workspace creation should work.
