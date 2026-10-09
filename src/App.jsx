import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { TaskProvider, useTasks } from './contexts/TaskContext';
import { PomodoroProvider } from './contexts/PomodoroContext';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { WorkspacePage } from './pages/WorkspacePage';
import { TasksPage } from './pages/TasksPage';
import { TaskDetailPage } from './pages/TaskDetailPage';
import { TimelinePage } from './pages/TimelinePage';
import { PomodoroPage } from './pages/PomodoroPage';
import { AuthPage } from './pages/AuthPage';
import { TaskModal } from './components/tasks/TaskModal';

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
