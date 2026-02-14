import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Input } from "../atoms";
import { userStorage, initializeDemoData } from "../../utils/storage";
import { useToast } from "../../contexts/ToastContext";

export const AuthPage = ({ onLogin }) => {
  const { showToast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    avatar: "#5865F2", // Default to Discord Blurple
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailHistory, setEmailHistory] = useState([]);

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
  React.useEffect(() => {
    initializeDemoData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isLogin) {
        // Login logic
        const user = await userStorage.login(formData.email, formData.password);
        if (user) {
          saveEmailToHistory(formData.email);
          onLogin(user);
          showToast(`Welcome back, ${user.name || "User"}!`, "success");
        } else {
          showToast("Invalid email or password", "error");
        }
      } else {
        // Register logic
        showToast("Silahkan verify akun di gmail...", "info");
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
      let msg = err.message || "Authentication failed. Please try again.";
      if (err.message?.includes("Email not confirmed")) {
        msg =
          "Please confirm your email first. Check your inbox for the verification link.";
      } else if (err.message?.includes("Invalid login credentials")) {
        msg =
          formData.email.toLowerCase().trim() === "john@gdsc.com"
            ? "Akun demo ini (john@gdsc.com) belum terdaftar. Silakan klik tombol '⚡ Register Demo Account' di bawah untuk mendaftarkannya terlebih dahulu."
            : "Invalid email or password. Make sure you've confirmed your email.";
      } else if (err.message?.includes("email rate limit")) {
        msg = "Too many attempts. Please wait a few minutes and try again.";
      }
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gray-700 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gray-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse delay-700"></div>
      </div>

      {/* Centered Modal Card */}
      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        {/* Loading Spinner - Top */}
        {loading && (
          <div className="flex justify-center mb-8">
            <div className="w-12 h-12 border-4 border-gray-600 border-t-gray-300 rounded-full animate-spin"></div>
          </div>
        )}

        {/* Modal Card - Dark Style */}
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-3xl border border-gray-800 p-6 sm:p-12 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm">
              {isLogin ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => {
                      setIsLogin(false);
                      setError("");
                    }}
                    className="text-white font-semibold hover:text-blue-300 transition-colors"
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
                      setError("");
                    }}
                    className="text-white font-semibold hover:text-blue-300 transition-colors"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <>
                <Input
                  label="Full Name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  isDark
                  required
                />

                {/* Avatar Color Selector */}
                <div className="mt-2 pt-4">
                  <label className="block text-sm font-semibold text-gray-300 mb-4">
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

            <Input
              label={isLogin ? "Email address" : "Email"}
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              list="email-history"
              isDark
              required
            />
            {/* Email autocomplete datalist */}
            <datalist id="email-history">
              {emailHistory.map((email, index) => (
                <option key={index} value={email} />
              ))}
            </datalist>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-gray-300">
                  Password
                </label>
                {isLogin && (
                  <a
                    href="#"
                    className="text-sm text-gray-400 hover:text-gray-300 font-medium"
                  >
                    Forgot?
                  </a>
                )}
              </div>
              <Input
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                isDark
                required
              />
            </div>

            {success && (
              <div className="flex items-start gap-3 bg-green-900/30 border border-green-800 text-green-300 px-4 py-3 rounded-xl">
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
              <div className="flex items-start gap-3 bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-xl">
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
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-sm hover:shadow-md transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none mt-10"
            >
              {loading ? "Signing in..." : isLogin ? "Login" : "Sign up"}
            </button>
          </form>

          {/* Demo Credentials */}
          {isLogin && (
            <div className="mt-10 pt-8 border-t border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                  Demo Credentials
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setFormData({
                      ...formData,
                      email: "john@gdsc.com",
                      password: "password123",
                      name: "John GDSC",
                    });
                    showToast(
                      "Form diisi! Sekarang klik 'Sign Up' untuk mendaftar.",
                      "info",
                    );
                  }}
                  className="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase tracking-tight border border-blue-900/50 px-2 py-1 rounded bg-blue-900/20 transition-all"
                >
                  ⚡ Register Demo Account
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center bg-gray-800/50 px-4 py-3 rounded-lg">
                  <span className="text-gray-400 font-medium">Email:</span>
                  <code className="text-gray-300 font-mono">john@gdsc.com</code>
                </div>
                <div className="flex justify-between items-center bg-gray-800/50 px-4 py-3 rounded-lg">
                  <span className="text-gray-400 font-medium">Pass:</span>
                  <code className="text-gray-300 font-mono">password123</code>
                </div>
              </div>
              <p className="mt-4 text-[10px] text-gray-500 text-center leading-relaxed">
                <span className="text-blue-500 font-bold">INFO:</span> Anda
                harus mendaftar (Sign Up) terlebih dahulu sebelum bisa login
                dengan akun di atas.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-10 text-xs text-gray-500">
          © 2026 TaskCo. All rights reserved
        </div>
      </div>
    </div>
  );
};
AuthPage.propTypes = {
  onLogin: PropTypes.func.isRequired,
};
