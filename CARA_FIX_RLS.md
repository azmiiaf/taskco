# 🔧 Cara Memperbaiki Error RLS "new row violates row-level security policy"

## ❌ Error yang Muncul:

```
Failed to create workspace: new row violates row-level security policy for table "workspaces"
```

## ✅ Penyebab:

RLS (Row Level Security) policies di Supabase belum dikonfigurasi dengan benar untuk workspace creation.

---

## 📋 LANGKAH PERBAIKAN (WAJIB DIIKUTI):

### Step 1: Buka Supabase SQL Editor

1. Buka **Supabase Dashboard** → https://supabase.com/dashboard
2. Pilih project Anda
3. Klik **SQL Editor** (ikon ⚡ di sidebar kiri)

### Step 2: Jalankan Script SQL

1. Klik **"+ New Query"**
2. Buka file `fix_all_rls_policies.sql` (ada di project folder)
3. **Copy SEMUA isi file** tersebut
4. **Paste** ke SQL Editor
5. Klik **"Run"** atau tekan `Ctrl+Enter`
6. **Tunggu sampai selesai** (akan muncul "Success" di pojok kanan bawah)

### Step 3: Verifikasi

1. Kembali ke aplikasi (http://localhost:5173)
2. **Refresh halaman** (F5)
3. Coba **create workspace** lagi
4. **Seharusnya berhasil!** ✅

---

## 🎯 Apa yang Diperbaiki?

Script SQL akan:

1. ✅ Membuat helper function `get_user_workspace_ids()` (mencegah infinite recursion)
2. ✅ Menghapus semua policy lama yang bermasalah
3. ✅ Membuat policy baru yang benar untuk:
   - **Workspaces**: Create, Read, Update, Delete
   - **Workspace Members**: View, Join, Leave
   - **Tasks**: Create, Read, Update, Delete
   - **Comments**: Create, Read, Delete

---

## 💡 Kenapa Error Ini Terjadi?

Supabase menggunakan **Row Level Security (RLS)** untuk mengamankan data. Setiap operasi (INSERT, SELECT, UPDATE, DELETE) harus diizinkan oleh **policy**.

Error muncul karena:

- ❌ Policy untuk INSERT workspace belum benar
- ❌ Atau policy menghalangi user yang sedang login

Script yang saya buat akan memperbaiki semua policy supaya user bisa:

- ✅ Create workspace (sebagai owner)
- ✅ View workspace (yang dia ikuti)
- ✅ Manage tasks di workspace-nya
- ✅ Dan semua fitur lainnya

---

## ⚠️ PENTING:

Jangan **skip** langkah ini! Tanpa menjalankan SQL script, aplikasi **TIDAK AKAN BISA** membuat workspace atau melakukan operasi database lainnya.

---

## 🚀 Setelah Fix:

Setelah menjalankan script, semua fitur akan bekerja:

- ✅ Create Workspace
- ✅ Invite Members
- ✅ Create Tasks
- ✅ Add Comments
- ✅ Update/Delete

**Silakan jalankan script sekarang dan beritahu saya hasilnya!** 🎉
