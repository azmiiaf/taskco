# Panduan Login dengan Email Verification ✅

Saya sudah memperbaiki kode aplikasi. Sekarang sistem akan bekerja seperti ini:

## ✅ Yang Sudah Diperbaiki:

1. **Pesan sukses registrasi** - Muncul notifikasi hijau setelah berhasil daftar
2. **Error message lebih jelas** - Memberitahu jika email belum diverifikasi
3. **Auto-switch ke Login** - Setelah daftar, otomatis pindah ke halaman login
4. **Form otomatis clear** - Setelah daftar, form dikosongkan

---

## 📋 Langkah-Langkah untuk Testing dengan Email Verification:

### Persiapan di Supabase Dashboard:

1. **Buka Supabase Dashboard** → https://supabase.com/dashboard
2. Pilih project Anda
3. Klik **Authentication** (sidebar kiri)
4. Klik tab **Providers**
5. Klik **Email**
6. **PASTIKAN "Confirm email" DICENTANG** ✅
7. Klik **Save**

### Flow Registrasi & Login:

#### **Step 1: Register**

1. Buka aplikasi Anda (http://localhost:5173)
2. Klik **"Sign up"**
3. Isi form:
   - **Full Name**: Azmi
   - **Email**: m.azmialfadillah@gmail.com
   - **Password**: **minimal 6 karakter** (contoh: `password123`)
   - Pilih avatar color
4. Klik **"Sign up"**
5. **Anda akan melihat notifikasi hijau**:
   > ✅ Registration successful! Please check your email (including spam folder) and click the confirmation link. After confirming, you can login here.

#### **Step 2: Cek Email & Verify**

1. Buka **Gmail** Anda (m.azmialfadillah@gmail.com)
2. Cari email dari **Supabase** / **noreply@mail.app.supabase.io**
3. **Periksa folder SPAM juga!** (biasanya masuk spam)
4. Klik link **"Confirm your mail"** di email tersebut
5. Browser akan terbuka dan konfirmasi berhasil

#### **Step 3: Login**

1. Kembali ke aplikasi (http://localhost:5173)
2. Sekarang form sudah di halaman **Login**
3. Masukkan:
   - **Email**: m.azmialfadillah@gmail.com
   - **Password**: password123 (atau password yang tadi dipakai)
4. Klik **"Login"**
5. **Berhasil! ✅** Anda akan masuk ke Dashboard

---

## ⚠️ Troubleshooting:

### Error: "Please confirm your email first"

**Penyebab**: Anda belum klik link verifikasi di email.  
**Solusi**: Cek inbox/spam Gmail, klik link verifikasi.

### Error: "email rate limit exceeded"

**Penyebab**: Terlalu banyak percobaan registrasi.  
**Solusi**:

1. **Tunggu 60 menit**, ATAU
2. **Hapus user lama** dari Supabase:
   - Dashboard → Authentication → Users
   - Cari email Anda → Klik titik tiga (⋮) → Delete User

### Error: "Password should be at least 6 characters"

**Penyebab**: Password terlalu pendek.  
**Solusi**: Gunakan password minimal 6 karakter (contoh: `pass123`)

### Email tidak datang?

1. **Cek folder Spam/Junk**
2. **Tunggu 1-2 menit** (kadang email delay)
3. Jika masih tidak ada, hapus user dari Supabase dan coba register lagi

---

## 🎯 Testing Berulang (untuk Development):

Jika ingin testing berkali-kali dengan email yang sama:

### Cara 1: Hapus User dari Supabase

Setiap kali selesai testing:

1. Supabase Dashboard → Authentication → Users
2. Cari user Anda → Delete
3. Bisa register lagi dengan email yang sama

### Cara 2: Gunakan Email Alias Gmail

Tidak perlu hapus user, buat "email baru" yang masuk ke inbox yang sama:

- `m.azmialfadillah+test1@gmail.com`
- `m.azmialfadillah+test2@gmail.com`
- `m.azmialfadillah+test3@gmail.com`

Semua email akan masuk ke `m.azmialfadillah@gmail.com`!

---

## 💡 Catatan Penting:

✅ **Email verification AKTIF** = Lebih aman, user harus verify email dulu  
❌ **Email verification NONAKTIF** = Lebih cepat untuk testing, tapi kurang aman

Untuk development sekarang, **saya rekomendasikan tetap aktifkan email verification** supaya Anda bisa test real flow seperti production nanti.

---

**Sudah siap dicoba!** 🚀

## Kalau ada error lagi, screenshot dan kirim ke saya ya!

## 🆘 Kenapa "Invalid login credentials" di Akun Demo?

Jika Anda mencoba login dengan `john@gdsc.com` dan gagal, itu karena **akun tersebut belum terdaftar** di database Supabase baru Anda.

**Solusinya:**

1. Klik tombol **"⚡ Register Demo Account"** di bagian bawah form login.
2. Anda akan diarahkan ke halaman Sign Up dengan data otomatis terisi.
3. Klik **"Sign Up"**.
4. Cek email verifikasi (jika aktif) dan konfirmasi.
5. Baru kemudian Anda bisa Login dengan akun tersebut.
