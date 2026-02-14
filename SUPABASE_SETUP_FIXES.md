# Supabase Configuration Fixes

## Problem 1: Weak Password Error

**Error**: "Password should be at least 6 characters"

**Solution**: Either use a longer password (6+ characters) OR reduce the minimum password length in Supabase.

### Step-by-Step (Reduce Password Requirement):

1. Go to your **Supabase Dashboard**
2. Click on **Authentication** (left sidebar)
3. Click on **Policies** tab
4. Scroll down to **Password Requirements**
5. Change **Minimum password length** from `6` to `4` (or whatever you prefer)
6. Click **Save**

**Recommended**: Just use a password with 6+ characters instead (e.g., "password123")

---

## Problem 2: Email Rate Limit Exceeded

**Error**: "email rate limit exceeded"

**Solution**: You've sent too many signup emails in a short time. Supabase limits this to prevent spam.

### Option A: Wait (Easiest)

- Wait **60 minutes** and try again
- The rate limit will reset automatically

### Option B: Disable Email Confirmation (For Development)

1. Go to your **Supabase Dashboard**
2. Click on **Authentication** (left sidebar)
3. Click on **Providers** tab
4. Click on **Email** provider
5. **UNCHECK** the box that says **"Confirm email"**
6. Click **Save**

**Important**: With email confirmation disabled, users can sign up and login immediately without verifying their email. This is fine for development but you should re-enable it for production.

### Option C: Increase Rate Limit (Pro Plan Only)

If you have a paid Supabase plan:

1. Go to **Settings** > **API**
2. Under **Rate Limiting**, adjust the email limits
3. Click **Save**

---

## Recommended Next Steps

1. **Disable Email Confirmation** (Option B above) - This will let you test immediately
2. Use a password with **at least 6 characters**
3. Try signing up again

After disabling email confirmation, the app will log you in immediately after registration without needing to check your email.
