-- RUN THIS IN SUPABASE SQL EDITOR
-- This adds the missing 'icon' column to your workspaces table.

ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS icon text DEFAULT 'folder';

-- Force existing workspaces to 'folder' if null
UPDATE public.workspaces SET icon = 'folder' WHERE icon IS NULL;

-- If you still get a schema cache error, run this to force a reload:
NOTIFY pgrst, 'reload schema';
