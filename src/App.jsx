import { useApp } from "./context/AppContext";
import AuthPage from "./pages/AuthPage";
import ChatPage from "./pages/ChatPage";
import VoicePage from "./pages/VoicePage";
import ScreeningPage from "./pages/ScreeningPage";
import DashboardPage from "./pages/DashboardPage";
import TherapyPage from "./pages/TherapyPage";
import NotificationsPage from "./pages/NotificationsPage";
import SettingsPage from "./pages/SettingsPage";
import { Sidebar, ToastContainer } from "./components/index.jsx";
import FacePage from "./pages/FacePage";
 // ← add this import at top

const PAGE_MAP = {
  chat:          ChatPage,
  voice:         VoicePage,
  face:          FacePage,                 // ← add this line
  screening:     ScreeningPage,
  dashboard:     DashboardPage,
  therapy:       TherapyPage,
  notifications: NotificationsPage,
  settings:      SettingsPage,
};

export default function App() {
  const { isLoggedIn, currentPage } = useApp();

  if (!isLoggedIn) return (
    <>
      <AuthPage />
      <ToastContainer />
    </>
  );

  const PageComponent = PAGE_MAP[currentPage] || ChatPage;

  return (
    <div className="app-wrapper">
      <Sidebar />
      <main className="main-content">
        <PageComponent />
      </main>
      <ToastContainer />
    </div>
  );
}
