import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { TaskProvider, useTasks } from './contexts/TaskContext';
import { PomodoroProvider, usePomodoro } from './contexts/PomodoroContext';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { WorkspacePage } from './pages/WorkspacePage';
import { TasksPage } from './pages/TasksPage';
import { TaskDetailPage } from './pages/TaskDetailPage';
import { TimelinePage } from './pages/TimelinePage';
import { PomodoroPage } from './pages/PomodoroPage';
import { AuthPage } from './pages/AuthPage';
import { TaskModal } from './components/tasks/TaskModal';
import { XIcon, TimerIcon } from './components/common/Icons';

function PomodoroCompletionModal() {
  const { completionNotice, clearCompletionNotice, switchMode, startTimer } = usePomodoro();
  const navigate = useNavigate();

  if (!completionNotice) return null;

  const isFocusEnd = completionNotice.mode === 'focus';

  const handleStartNextSession = () => {
    const nextMode = isFocusEnd ? 'shortBreak' : 'focus';
    switchMode(nextMode);
    clearCompletionNotice();
    startTimer();
    navigate('/pomodoro');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-[var(--accent-progress-bg)] border border-[var(--accent-progress)] flex items-center justify-center text-[var(--accent-progress)]">
          <TimerIcon className="w-6 h-6 animate-bounce" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            {completionNotice.title}
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            {completionNotice.message}
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleStartNextSession}
            className="w-full sm:w-auto px-4 py-2 text-xs font-semibold bg-[var(--text-primary)] text-[var(--bg-surface)] rounded-md hover:opacity-90 transition-opacity"
          >
            {isFocusEnd ? '☕ Mulai Istirahat (5 Menit)' : '🎯 Mulai Fokus Lagi (25 Menit)'}
          </button>
          <button
            type="button"
            onClick={clearCompletionNotice}
            className="w-full sm:w-auto px-3.5 py-2 text-xs font-medium border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] rounded-md transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

function MainAppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const { createTask } = useTasks();

  const handleCreateTask = (taskData) => {
    createTask(taskData);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex antialiased">
      {/* Left Sidebar Navigation */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)}
      />

      {/* Main Content Area (Offset on desktop for sidebar width) */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64">
        {/* Top Header Bar */}
        <Header
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)}
        />

        {/* Page Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Routes>
            <Route
              path="/"
              element={<WorkspacePage onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)} />}
            />
            <Route path="/workspace" element={<Navigate to="/" replace />} />
            <Route
              path="/tasks"
              element={<TasksPage onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)} />}
            />
            <Route path="/tasks/:taskId" element={<TaskDetailPage />} />
            <Route
              path="/timeline"
              element={<TimelinePage onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)} />}
            />
            <Route path="/pomodoro" element={<PomodoroPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="*"
              element={
                <div className="p-12 text-center space-y-3">
                  <h1 className="text-lg font-bold text-[var(--text-primary)]">404 - Halaman Tidak Ditemukan</h1>
                  <p className="text-xs text-[var(--text-secondary)]">Halaman yang Anda cari tidak tersedia.</p>
                </div>
              }
            />
          </Routes>
        </main>
      </div>

      {/* Global New Task Modal */}
      <TaskModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        onSave={handleCreateTask}
      />

      {/* Global Pomodoro Completion Modal */}
      <PomodoroCompletionModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TaskProvider>
          <PomodoroProvider>
            <BrowserRouter>
              <MainAppLayout />
            </BrowserRouter>
          </PomodoroProvider>
        </TaskProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
