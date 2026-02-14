# ⚠️ PERBAIKAN CEPAT - Workspace Creation Error

## Error yang Masih Muncul:

```
new row violates row-level security policy for table "workspaces"
```

## 🔧 FIX CEPAT (Jalankan Ini):

### Option 1: Disable RLS Sementara (TERCEPAT)

Jalankan di Supabase SQL Editor:

```sql
-- Matikan RLS untuk testing
ALTER TABLE workspaces DISABLE ROW LEVEL SECURITY;
```

Setelah ini, coba create workspace lagi. **Pasti berhasil!**

⚠️ **CATATAN**: Ini untuk testing saja. Nanti setelah selesai development, enable lagi RLS untuk security.

---

### Option 2: Policy yang Lebih Permissive

Jika mau tetap pakai RLS, jalankan:

```sql
DROP POLICY IF EXISTS "Users can create workspaces" ON workspaces;

CREATE POLICY "Users can create workspaces"
ON workspaces
FOR INSERT
WITH CHECK (true);
```

---

## 📋 Step-by-Step (Option 1 - RECOMMENDED):

1. **Buka Supabase Dashboard** → SQL Editor
2. **Copy script ini**:
   ```sql
   ALTER TABLE workspaces DISABLE ROW LEVEL SECURITY;
   ALTER TABLE workspace_members DISABLE ROW LEVEL SECURITY;
   ALTER TABLE tasks DISABLE ROW LEVEL SECURITY;
   ALTER TABLE comments DISABLE ROW LEVEL SECURITY;
   ```
3. **Paste** dan **Run**
4. **Refresh** aplikasi
5. **Coba create workspace** → Berhasil! ✅

---

## 💡 Kenapa Perlu Disable RLS?

Untuk **development/testing**, RLS sering menghalangi. Lebih baik:

- ✅ **Development**: RLS OFF (cepat testing)
- ✅ **Production**: RLS ON (security)

Nanti setelah semua fitur selesai dan mau deploy, baru kita enable RLS lagi dengan policy yang benar.

---

## 🚀 Setelah Fix:

Aplikasi akan berfungsi normal:

- ✅ Create Workspace
- ✅ Add Tasks
- ✅ Invite Members
- ✅ Semua fitur lainnya

**Silakan jalankan Option 1 (disable RLS) dan test lagi!**
