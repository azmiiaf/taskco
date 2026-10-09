import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CheckIcon, AlertTriangleIcon } from '../components/common/Icons';

export function AuthPage() {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const { signIn, signUp, guestLogin, user, isConfigured, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in, redirect to workspace or intended page
  useEffect(() => {
    if (user) {
      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    }
  }, [user, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMessage('');

    if (!email.trim() || !password) {
      setLocalError('Email dan kata sandi wajib diisi.');
      return;
    }

    if (tab === 'register') {
      if (password.length < 6) {
        setLocalError('Kata sandi minimal harus 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (tab === 'login') {
        const { user: loggedInUser, error } = await signIn(email.trim(), password);
        if (error) {
          setLocalError(error.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
        } else if (loggedInUser) {
          navigate('/', { replace: true });
        }
      } else {
        const { user: registeredUser, session, error } = await signUp(email.trim(), password, fullName.trim());
        if (error) {
          setLocalError(error.message || 'Pendaftaran gagal. Silakan coba lagi.');
        } else if (registeredUser) {
          if (!session) {
            setSuccessMessage('Pendaftaran berhasil! Silakan periksa email Anda untuk konfirmasi tautan pendaftaran.');
          } else {
            navigate('/', { replace: true });
          }
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestEntry = () => {
    guestLogin('Pengguna Demo');
    navigate('/', { replace: true });
  };

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12 space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="w-9 h-9 rounded bg-[var(--text-primary)] text-[var(--bg-surface)] font-black text-sm flex items-center justify-center mx-auto">
          T
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {tab === 'login' ? 'Masuk ke TaskCo' : 'Buat Akun TaskCo'}
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Workspace kolaboratif & manajemen tugas dengan sesi login aktif selama 7 hari
        </p>
      </div>

      {/* Supabase status hint */}
      {!isConfigured && (
        <div className="p-3.5 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Mode Standalone / Demo Lokal</span>
          </div>
          <p className="text-[var(--text-secondary)] text-[11px]">
            Supabase URL & Anon Key belum terpasang di file <code>.env</code>. Anda tetap dapat masuk langsung dan data akan tersimpan di browser Anda.
          </p>
        </div>
      )}

      {/* Main Form Card */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-6 shadow-sm space-y-5">
        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded text-xs">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setLocalError('');
              setSuccessMessage('');
            }}
            className={`py-2 text-center font-medium rounded transition-colors ${
              tab === 'login'
                ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setLocalError('');
              setSuccessMessage('');
            }}
            className={`py-2 text-center font-medium rounded transition-colors ${
              tab === 'register'
                ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Daftar Akun
          </button>
        </div>

        {/* Error / Success Messages */}
        {(localError || authError) && (
          <div className="p-3 bg-[var(--accent-urgent-bg)] border border-[var(--accent-urgent)] text-[var(--accent-urgent)] rounded text-xs flex items-start gap-2">
            <AlertTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{localError || authError}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-[var(--accent-success-bg)] border border-[var(--accent-success)] text-[var(--accent-success)] rounded text-xs flex items-start gap-2">
            <CheckIcon className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Nama Lengkap
              </label>
              <input
                id="auth-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Budi Pratama"
                className="w-full px-3 py-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Alamat Email <span className="text-[var(--accent-urgent)]">*</span>
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@domain.com"
              className="w-full px-3 py-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Kata Sandi <span className="text-[var(--accent-urgent)]">*</span>
            </label>
            <input
              id="auth-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full px-3 py-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          {tab === 'register' && (
            <div>
              <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Konfirmasi Kata Sandi <span className="text-[var(--accent-urgent)]">*</span>
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className="w-full px-3 py-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 text-xs font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isSubmitting
                ? 'Memproses...'
                : tab === 'login'
                ? 'Masuk ke Aplikasi'
                : 'Daftar Sekarang'}
            </button>
          </div>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--border-subtle)]" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase">
            <span className="bg-[var(--bg-surface)] px-2 text-[var(--text-muted)] font-semibold">Atau</span>
          </div>
        </div>

        {/* Guest Demo Login Button */}
        <button
          type="button"
          onClick={handleGuestEntry}
          className="w-full py-2 px-4 text-xs font-medium bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--border-subtle)] rounded transition-colors"
        >
          Lanjut sebagai Tamu (Guest Mode)
        </button>
      </div>

      {/* Session Note */}
      <p className="text-[11px] text-center text-[var(--text-muted)]">
        Sesi login akan disimpan di perangkat ini selama 7 hari kalender.
      </p>
    </div>
  );
}
