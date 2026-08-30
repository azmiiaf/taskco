import { useState } from "react";
import PropTypes from "prop-types";
import { usePomodoro } from "../../contexts/PomodoroContext";
import { useToast } from "../../contexts/ToastContext";
import {
  UserInfo,
  Dropdown,
  DropdownItem,
  DropdownDivider,
  PomodoroTimer,
  ConfirmModal,
} from "../molecules";
import { useTheme } from "../../hooks/useTheme";

export const Header = ({
  logo,
  title,
  subtitle,
  user,
  onLogout,
  actions,
  backButton,
  className = "",
}) => {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { isActive, timeLeft, mode } = usePomodoro();
  const [isPomodoroOpen, setIsPomodoroOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const isDark = theme === "dark";

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <>
      <header
        className={`
        ${isDark ? "bg-[#0b0b0b] border-[#1f1f1f]" : "bg-white border-neutral-200"}
        border-b sticky top-0 z-40 backdrop-blur-sm
        ${className}
      `
          .trim()
          .replace(/\s+/g, " ")}
      >
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-[1800px]">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4 sm:gap-8">
            {/* Left Section */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              {backButton && <div className="shrink-0">{backButton}</div>}

              {logo && (
                <div className="shrink-0 hidden md:block text-2xl font-bold">
                  {logo}
                </div>
              )}

              {title && (
                <div className="min-w-0 max-w-[150px] sm:max-w-none flex-1">
                  <h1
                    className={`text-xl sm:text-3xl font-bold truncate leading-tight ${isDark ? "text-white" : "text-neutral-900"}`}
                  >
                    {title}
                  </h1>
                  {subtitle && (
                    <p
                      className={`text-[10px] sm:text-sm truncate hidden lg:block ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  isDark
                    ? "border-[#2a2a2a] bg-[#111111] hover:bg-[#171717] text-neutral-200"
                    : "border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-700"
                }`}
                aria-label="Toggle theme"
              >
                {theme === "light" ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                )}
              </button>

              {/* Pomodoro Timer */}
              <Dropdown
                align="right"
                closeOnInsideClick={false}
                onOpenChange={setIsPomodoroOpen}
                trigger={
                  <button
                    className={`flex items-center gap-2 p-2 rounded-lg transition-all cursor-pointer ${isDark ? "hover:bg-[#171717]" : "hover:bg-neutral-100"} ${isActive && !isPomodoroOpen ? (isDark ? "bg-[#171717] px-3" : "bg-neutral-100 px-3") : ""}`}
                    aria-label="Pomodoro Timer"
                  >
                    <svg
                      className={`w-5 h-5 transition-colors ${isActive && !isPomodoroOpen ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-300"}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {isActive && !isPomodoroOpen && (
                      <span
                        className={`font-mono text-sm font-bold transition-colors ${mode === "FOCUS" && timeLeft <= 60 ? "text-red-600 animate-pulse" : "text-neutral-900 dark:text-neutral-100"}`}
                      >
                        {formatTime(timeLeft)}
                      </span>
                    )}
                  </button>
                }
              >
                <PomodoroTimer />
              </Dropdown>

              {actions && <div className="hidden lg:block">{actions}</div>}

              {user && (
                <Dropdown
                  align="right"
                  trigger={
                    <button
                      className={`flex items-center gap-2 sm:gap-3 rounded-lg px-3 sm:px-4 py-2 transition-all cursor-pointer border ${isDark ? "hover:bg-[#171717] border-transparent hover:border-[#2a2a2a]" : "hover:bg-neutral-100 border-neutral-200 hover:border-neutral-300"}`}
                    >
                      <UserInfo user={user} size="sm" />
                      <svg
                        className="w-4 h-4 text-gray-600 dark:text-gray-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                  }
                >
                  <div className="py-2">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {user.email}
                      </p>
                      {/* Invite ID Section */}
                      <div
                        className="mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-600 flex items-center justify-between group/invite cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
                        onClick={() => {
                          const inviteId = user.inviteId || user.invite_id;
                          if (inviteId) {
                            navigator.clipboard.writeText(inviteId);
                            showToast("Invite ID copied to clipboard!", "info");
                          }
                        }}
                        title="Click to copy Invite ID"
                      >
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 leading-none mb-1">
                            Invite ID
                          </span>
                          <span className="text-xs font-mono font-bold text-gray-700 dark:text-gray-300">
                            {user.inviteId || user.invite_id}
                          </span>
                        </div>
                        <svg
                          className="w-4 h-4 text-gray-400 group-hover/invite:text-blue-500 transition-colors"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    </div>
                    <DropdownDivider />
                    <DropdownItem
                      icon="🚪"
                      onClick={() => setIsLogoutConfirmOpen(true)}
                      danger
                    >
                      Logout
                    </DropdownItem>
                  </div>
                </Dropdown>
              )}
            </div>
          </div>
        </div>
      </header>

      <ConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={onLogout}
        title="Konfirmasi Logout"
        message="Apakah Anda yakin ingin keluar dari TaskCo? Sesi Anda akan berakhir."
        confirmText="Logout Sekarang"
        cancelText="Batal"
        isDanger={true}
      />
    </>
  );
};

Header.propTypes = {
  logo: PropTypes.node,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    email: PropTypes.string,
    inviteId: PropTypes.string,
    invite_id: PropTypes.string,
  }),
  onLogout: PropTypes.func,
  actions: PropTypes.node,
  backButton: PropTypes.node,
  className: PropTypes.string,
};
