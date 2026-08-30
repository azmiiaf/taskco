import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Input } from "../atoms";
import { userStorage, initializeDemoData } from "../../utils/storage";
import { useToast } from "../../contexts/ToastContext";
import { useTheme } from "../../hooks/useTheme";

export const AuthPage = ({ onLogin, isRecovery, onRecoveryComplete }) => {
  const { showToast } = useToast();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isLogin, setIsLogin] = useState(true);
  const [isResetMode, setIsResetMode] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    avatar: "#5865F2", // Default to Discord Blurple
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailHistory, setEmailHistory] = useState([]);

  // Detect recovery mode from URL hash or prop
  useEffect(() => {
    const hash = window.location.hash;
    if (isRecovery || (hash && hash.includes("type=recovery"))) {
      setIsUpdateMode(true);
      setIsLogin(false);
      setIsResetMode(false);
      // Small delay to ensure toast shows after rendering
      setTimeout(() => {
        showToast(
          "Tautan diverifikasi! Silakan buat kata sandi baru.",
          "success",
        );
      }, 100);
    }
  }, [isRecovery, showToast]);

  // Load email history from localStorage
  useEffect(() => {
    const history = localStorage.getItem("loginEmailHistory");
    if (history) {
      try {
        setEmailHistory(JSON.parse(history));
      } catch (e) {
        console.error("Failed to parse email history:", e);
      }
    }
  }, []);

  // Save email to history
  const saveEmailToHistory = (email) => {
    const newHistory = [
      email,
      ...emailHistory.filter((e) => e !== email),
    ].slice(0, 10); // Keep last 10
    setEmailHistory(newHistory);
    localStorage.setItem("loginEmailHistory", JSON.stringify(newHistory));
  };

  // Initialize demo data on mount
  useEffect(() => {
    initializeDemoData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isUpdateMode) {
        // Validation for password confirmation
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Password dan konfirmasi password tidak cocok!");
        }
        if (formData.password.length < 6) {
          throw new Error("Password minimal harus 6 karakter.");
        }

        // Update password logic (returning from email link)
        await userStorage.updatePassword(formData.password);
        showToast("Kata sandi berhasil diperbarui! Silakan login.", "success");
        setIsUpdateMode(false);
        setIsLogin(true);
        setFormData({ ...formData, password: "", confirmPassword: "" });
        if (onRecoveryComplete) onRecoveryComplete();
      } else if (isResetMode) {
        // Request reset password logic
        await userStorage.resetPasswordForEmail(formData.email);
        showToast("Tautan reset terkirim! Periksa Gmail Anda.", "success");
        setSuccess(
          "✅ Tautan reset telah dikirim ke email Anda. Periksa juga folder spam.",
        );
        setIsResetMode(false);
        setIsLogin(true);
      } else if (isLogin) {
        // Login logic
        const user = await userStorage.login(formData.email, formData.password);
        if (user) {
          saveEmailToHistory(formData.email);
          onLogin(user);
          showToast("Login Berhasil!", "success");
        } else {
          showToast("Login Gagal: Email atau password salah.", "error");
        }
      } else {
        // Register logic
        showToast("Sedang mendaftarkan akun...", "info");
        // userStorage.signup returns { user, session }
        const { user, session } = await userStorage.signup(
          formData.email,
          formData.password,
          {
            name: formData.name,
            avatar: formData.avatar,
            invite_id: Math.random().toString(36).substring(7).toUpperCase(), // Generate a simple invite ID
          },
        );

        if (user && !session) {
          showToast(
            "Pendaftaran Berhasil! Silakan cek Gmail Anda untuk verifikasi.",
            "success",
          );
          // Email confirmation enabled, session is null
          setSuccess(
            "✅ Pendaftaran berhasil! Silakan cek Gmail Anda (termasuk folder spam) dan klik link konfirmasi. Setelah verifikasi, Anda dapat login di sini.",
          );
          setIsLogin(true); // Switch to login view
          // Clear form
          setFormData({
            name: "",
            email: "",
            password: "",
            avatar: "#5865F2",
          });
        } else if (user && session) {
          // Auto-login (email confirmation disabled)
          onLogin(user);
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      const msg = err.message || "Authentication failed. Please try again.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  // Discord-style color palette for avatars
  const avatarColors = [
    { color: "#5865F2", name: "Blurple" },
    { color: "#57F287", name: "Green" },
    { color: "#FEE75C", name: "Yellow" },
    { color: "#EB459E", name: "Fuchsia" },
    { color: "#ED4245", name: "Red" },
    { color: "#F26522", name: "Orange" },
    { color: "#00D9FF", name: "Cyan" },
    { color: "#9B59B6", name: "Purple" },
  ];

  // Get initials from name
  const getInitials = (name) => {
    if (!name) return "?";
    const words = name.trim().split(" ");
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f4] relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(17,17,17,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.03)_1px,transparent_1px)] bg-[size:32px_32px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        {loading && (
          <div className="flex justify-center mb-8">
            <div className="w-12 h-12 border-4 border-neutral-300 border-t-neutral-900 rounded-full animate-spin"></div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-10 shadow-[0_1px_0_rgba(17,17,17,0.04)]">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-4xl font-bold text-neutral-900 mb-3">
              {isUpdateMode
                ? "New Password"
                : isResetMode
                  ? "Reset Password"
                  : isLogin
                    ? "Welcome Back"
                    : "Create Account"}
            </h2>
            <p className="text-neutral-500 text-xs sm:text-sm">
              {isUpdateMode ? (
                "Set a secure new password for your account."
              ) : isResetMode ? (
                <>
                  Remember your password?{" "}
                  <button
                    onClick={() => {
                      setIsResetMode(false);
                      setIsLogin(true);
                      setError("");
                      setSuccess("");
                    }}
                    className="text-black font-semibold hover:text-neutral-600 transition-colors"
                  >
                    Sign in
                  </button>
                </>
              ) : isLogin ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => {
                      setIsLogin(false);
                      setIsResetMode(false);
                      setError("");
                      setSuccess("");
                    }}
                    className="text-black font-semibold hover:text-neutral-600 transition-colors"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => {
                      setIsLogin(true);
                      setIsResetMode(false);
                      setError("");
                      setSuccess("");
                    }}
                    className="text-black font-semibold hover:text-neutral-600 transition-colors"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && !isResetMode && !isUpdateMode && (
              <>
                <Input
                  label="Full Name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  isDark={isDark}
                  required
                />

                {/* Avatar Color Selector */}
                <div className="mt-2 pt-4">
                  <label
                    className={`block text-sm font-semibold mb-4 ${
                      isDark ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Choose your avatar color
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {avatarColors.map((avatar) => (
                      <button
                        key={avatar.color}
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, avatar: avatar.color })
                        }
                        className={`aspect-square rounded-full flex items-center justify-center text-white font-bold text-sm transition-all transform hover:scale-110 relative
                          ${
                            formData.avatar === avatar.color
                              ? "scale-105 ring-4 ring-white/30 ring-offset-2 ring-offset-gray-900 shadow-xl"
                              : "hover:shadow-lg"
                          }`}
                        style={{ backgroundColor: avatar.color }}
                      >
                        {getInitials(formData.name)}
                        {formData.avatar === avatar.color && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                            <svg
                              className="w-3 h-3 text-green-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {!isUpdateMode && (
              <>
                <Input
                  label={isLogin || isResetMode ? "Email address" : "Email"}
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  list="email-history"
                  isDark={isDark}
                  required
                />
                <datalist id="email-history">
                  {emailHistory.map((email, index) => (
                    <option key={index} value={email} />
                  ))}
                </datalist>
              </>
            )}

            {!isResetMode && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label
                    className={`block text-sm font-semibold ${
                      isDark ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    {isUpdateMode ? "New Password" : "Password"}
                  </label>
                  {isLogin && !isUpdateMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsResetMode(true);
                        setIsLogin(false);
                        setError("");
                        setSuccess("");
                      }}
                      className={`text-sm font-medium cursor-pointer ${
                        isDark
                          ? "text-gray-400 hover:text-gray-300"
                          : "text-gray-600 hover:text-gray-700"
                      }`}
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <Input
                  type="password"
                  placeholder={
                    isUpdateMode ? "Min 6 characters" : "Enter your password"
                  }
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  isDark={isDark}
                  required
                />
              </div>
            )}

            {isUpdateMode && (
              <Input
                label="Confirm New Password"
                type="password"
                placeholder="Repeat your new password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                isDark={isDark}
                required
              />
            )}

            {success && (
              <div className="flex items-start gap-3 bg-green-900/30 border border-green-800 text-green-300 px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                <svg
                  className="w-5 h-5 shrink-0 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-sm font-medium">{success}</span>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-3 bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                <svg
                  className="w-5 h-5 shrink-0 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-neutral-800 text-white font-medium py-3 rounded-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-10"
            >
              {loading
                ? "Processing..."
                : isUpdateMode
                  ? "Update Password"
                  : isResetMode
                    ? "Send Reset Link"
                    : isLogin
                      ? "Login"
                      : "Sign up"}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-10 text-xs text-neutral-500">
          © 2026 TaskCo. All rights reserved
        </div>
      </div>
    </div>
  );
};
AuthPage.propTypes = {
  onLogin: PropTypes.func.isRequired,
  isRecovery: PropTypes.bool,
  onRecoveryComplete: PropTypes.func,
};
