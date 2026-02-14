-- Add start_date column to tasks table
alter table public.tasks 
add column start_date timestamp with time zone;

-- Request Supabase to refresh the schema cache
-- (Usually automatic, but good to know)
comment on table public.tasks is 'Table for storing workspace tasks with start and due dates';
