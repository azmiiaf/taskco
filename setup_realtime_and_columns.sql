-- 1. Pastikan tabel tasks punya kolom start_date dan created_by
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS start_date timestamp with time zone;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES profiles(id);

-- 2. Aktifkan Realtime untuk tabel-tabel utama
-- Kita perlu memasukkan tabel ke dalam publikasi 'supabase_realtime'
-- agar Supabase mengirimkan perubahan data ke aplikasi secara live.

-- Bersihkan jika sudah ada (opsional)
-- ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS tasks, workspaces, workspace_members;

-- Tambahkan tabel ke publikasi Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE workspaces;
ALTER PUBLICATION supabase_realtime ADD TABLE workspace_members;

-- 3. Set Replica Identity ke FULL
-- Ini penting agar SEMUA data kolom dikirim dalam payload notifikasi
ALTER TABLE tasks REPLICA IDENTITY FULL;
ALTER TABLE workspace_members REPLICA IDENTITY FULL;
ALTER TABLE workspaces REPLICA IDENTITY FULL;
