# Development Notes - Supabase Rate Limiting

## Email Rate Limit Issue

Ketika testing signup/register berulang kali, Anda mungkin akan mendapat error:

```
email rate limit exceeded
```

### Penyebab:

- Supabase membatasi jumlah email signup dari IP/device yang sama
- Default limit: ~3-5 registrasi per jam
- Ini **proteksi keamanan** untuk mencegah spam

### Solusi untuk Development:

#### 1. Tunggu (RECOMMENDED)

- Tunggu **10-60 menit**
- Rate limit akan reset otomatis

#### 2. Testing dengan User yang Sudah Ada

Daripada register akun baru terus, gunakan akun yang sudah terdaftar:

- Email: `m.azmialfadillah@gmail.com`
- Password: (yang Anda gunakan saat register)

atau

- Email: `20220171522@ubharajaya.ac.id`
- Password: (yang Anda gunakan)

#### 3. Hapus User Lama

Jika perlu test signup flow:

1. Buka Supabase Dashboard
2. Authentication > Users
3. Hapus user lama
4. Tunggu 5-10 menit
5. Test signup lagi

### Rate Limit di Supabase:

Untuk **Supabase Free Tier**:

- Tidak bisa adjust rate limit
- Harus upgrade ke **Pro Plan** ($25/month)

Untuk **Testing berulang**, lebih baik:

1. Test **Login flow** dengan akun existing
2. Untuk test **Signup flow**, gunakan:
   - Email alias: `youremail+test1@domain.com`, `+test2`, `+test3`
   - Hapus user lama sebelum test ulang

---

## Tips Development:

### Testing Login (tanpa rate limit):

✅ Bisa dilakukan unlimited kali

- Login
- Logout
- Login lagi

### Testing Signup (ada rate limit):

⚠️ Dibatasi ~3-5x per jam

- Gunakan email berbeda
- Atau tunggu 1 jam
- Atau hapus user lama dulu

---

## Kesimpulan

Error "email rate limit exceeded" adalah **normal** untuk development.

**Solusi terbaik:**

1. Test dengan **Login** (bukan Signup) untuk fitur-fitur lain
2. Hanya test **Signup** sekali-sekali
3. Gunakan email alias jika perlu akun baru

Aplikasi Anda sudah **berfungsi dengan baik**! Rate limit ini justru tanda bahwa security Supabase bekerja dengan baik. ✅
