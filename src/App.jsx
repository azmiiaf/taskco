import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { AuthPage, DashboardPage, TaskBoardPage } from "./components/pages";
import { userStorage } from "./utils/storage";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ToastProvider } from "./contexts/ToastContext";
import { PomodoroProvider } from "./contexts/PomodoroContext";
import { Toaster } from "react-hot-toast";
import { useNotifications } from "./hooks/useNotifications";
import "./index.css";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [initialTaskId, setInitialTaskId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRecoveryFlow, setIsRecoveryFlow] = useState(false);

  // Detect recovery flow
  useEffect(() => {
    const hash = window.location.hash;
    if (
      hash &&
      (hash.includes("type=recovery") || hash.includes("access_token="))
    ) {
      setIsRecoveryFlow(true);
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await userStorage.getCurrent();
        if (user) {
          setCurrentUser(user);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    await userStorage.logout();
    setCurrentUser(null);
    setSelectedWorkspace(null);
  };

  const handleSelectWorkspace = (workspace) => {
    setSelectedWorkspace(workspace);
    setInitialTaskId(null);
  };

  const handleSelectTask = (workspace, taskId) => {
    setSelectedWorkspace(workspace);
    setInitialTaskId(taskId);
  };

  const handleClearInitialTask = () => {
    setInitialTaskId(null);
  };

  const handleBackToDashboard = () => {
    setSelectedWorkspace(null);
    setInitialTaskId(null);
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 dark:from-[#181818] dark:to-[#212121] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-gray-300 dark:border-[#404040] border-t-blue-500 rounded-full animate-spin mx-auto mb-6" />
            <p className="text-gray-600 dark:text-[#b4b4b4] font-medium text-lg">
              Loading TaskCo...
            </p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <PomodoroProvider>
          <AppContent
            currentUser={currentUser}
            selectedWorkspace={selectedWorkspace}
            initialTaskId={initialTaskId}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onSelectWorkspace={handleSelectWorkspace}
            onSelectTask={handleSelectTask}
            onClearInitialTask={handleClearInitialTask}
            onBack={handleBackToDashboard}
            isRecoveryFlow={isRecoveryFlow}
            setIsRecoveryFlow={setIsRecoveryFlow}
          />
          <Toaster
            position="top-center"
            toastOptions={{
              className:
                "dark:bg-[#303030] dark:text-white dark:border-[#404040]",
              style: {
                borderRadius: "12px",
                background: "#fff",
                color: "#333",
              },
              success: {
                duration: 4000,
                theme: {
                  primary: "#10b981",
                },
              },
              error: {
                duration: 4000,
                theme: {
                  primary: "#ef4444",
                },
              },
            }}
          />
        </PomodoroProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

// Sub-component to access ToastContext
function AppContent({
  currentUser,
  selectedWorkspace,
  initialTaskId,
  onLogin,
  onLogout,
  onSelectWorkspace,
  onSelectTask,
  onClearInitialTask,
  onBack,
  isRecoveryFlow,
  setIsRecoveryFlow,
}) {
  // Now this is inside ToastProvider!
  useNotifications(currentUser);

  // If in recovery flow, MUST show AuthPage to allow password update
  if (isRecoveryFlow || !currentUser) {
    return (
      <AuthPage
        onLogin={onLogin}
        isRecovery={isRecoveryFlow}
        onRecoveryComplete={() => setIsRecoveryFlow(false)}
      />
    );
  }

  if (selectedWorkspace) {
    return (
      <TaskBoardPage
        workspace={selectedWorkspace}
        user={currentUser}
        initialTaskId={initialTaskId}
        onClearInitialTask={onClearInitialTask}
        onBack={onBack}
        onLogout={onLogout}
      />
    );
  }

  return (
    <DashboardPage
      user={currentUser}
      onSelectWorkspace={onSelectWorkspace}
      onSelectTask={onSelectTask}
      onLogout={onLogout}
    />
  );
}

AppContent.propTypes = {
  currentUser: PropTypes.object,
  selectedWorkspace: PropTypes.object,
  initialTaskId: PropTypes.string,
  onLogin: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
  onSelectWorkspace: PropTypes.func.isRequired,
  onSelectTask: PropTypes.func.isRequired,
  onClearInitialTask: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  isRecoveryFlow: PropTypes.bool.isRequired,
  setIsRecoveryFlow: PropTypes.func.isRequired,
};

export default App;
