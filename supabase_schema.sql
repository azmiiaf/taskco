-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- USERS Profile (extends Supabase Auth)
create table profiles (
  id uuid references auth.users not null primary key,
  email text,
  name text,
  avatar text,
  invite_id text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- WORKSPACES
create table workspaces (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  currency text default 'IDR',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- WORKSPACE MEMBERS (Many-to-Many)
create table workspace_members (
  workspace_id uuid references workspaces(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  role text default 'member', -- owner, admin, member
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (workspace_id, user_id)
);

-- TASKS
create table tasks (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  title text not null,
  description text,
  status text default 'todo', -- todo, in-progress, done
  priority text default 'medium', -- low, medium, high
  checklist jsonb default '[]'::jsonb,
  complexity integer default 0,
  due_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TASK ASSIGNEES (Many-to-Many)
create table task_assignees (
  task_id uuid references tasks(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  primary key (task_id, user_id)
);

-- COMMENTS
create table comments (
  id uuid default uuid_generate_v4() primary key,
  task_id uuid references tasks(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PUBLIC ACCESS (for now, to simplify migration, enable RLS later or set loose policies)
alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table tasks enable row level security;
alter table comments enable row level security;

-- POLICIES (Basic)

-- Profiles: Public read (for showing avatars etc), edit own only
create policy "Public profiles are viewable by everyone." on profiles for select using ( true );
create policy "Users can insert their own profile." on profiles for insert with check ( auth.uid() = id );
create policy "Users can update own profile." on profiles for update using ( auth.uid() = id );

-- Helper Function for RLS (Prevents infinite recursion)
create or replace function get_user_workspace_ids()
returns setof uuid
language sql
security definer
set search_path = public
stable
as $$
  select workspace_id from workspace_members where user_id = auth.uid();
$$;

-- Workspaces: Visible to members
create policy "Workspaces visible to members" on workspaces for select using (
  id in (select get_user_workspace_ids())
);

create policy "Users can create workspaces" on workspaces for insert with check ( true );

-- Workspace Members: Visible to members of same workspace
create policy "Members visible to workspace members" on workspace_members for select using (
  workspace_id in (select get_user_workspace_ids())
);

create policy "Users can join workspaces" on workspace_members for insert with check ( user_id = auth.uid() );

-- Tasks: Visible to workspace members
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

-- Comments: Visible to workspace members
create policy "Comments visible to workspace members" on comments for select using (
  task_id in (select id from tasks where workspace_id in (select get_user_workspace_ids()))
);

create policy "Members can create comments" on comments for insert with check (
  task_id in (select id from tasks where workspace_id in (select get_user_workspace_ids()))
);

-- TRIGGER: Create profile on signup
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, name, invite_id)
  values (new.id, new.email, new.raw_user_meta_data->>'name', substring(md5(random()::text) from 0 for 7));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- TRIGGER: Auto-add creator as 'owner' of workspace
create or replace function public.handle_new_workspace()
returns trigger as $$
begin
  insert into public.workspace_members (workspace_id, user_id, role)
  values (new.id, auth.uid(), 'owner');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_workspace_created on public.workspaces;
create trigger on_workspace_created
  after insert on public.workspaces
  for each row execute procedure public.handle_new_workspace();
