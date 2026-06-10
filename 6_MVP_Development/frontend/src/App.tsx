import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Sidebar from "./components/Layout/Sidebar";
import Header from "./components/Layout/Header";

import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import VoicePage from "./pages/VoicePage";
import SettingsPage from "./pages/SettingsPage";
import EmergencyPage from "./pages/EmergencyPage";
import HistoryPage from "./pages/HistoryPage";

// Layout wrapper
function Layout({ children, title }: { children: React.ReactNode, title: string }) {
  return (
    <div className="workspace">
      <Header title={title} />
      {children}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Sidebar />
          <Routes>
            <Route path="/" element={<Layout title="Welcome"><HomePage /></Layout>} />
            <Route path="/chat" element={<Layout title="Chat"><ChatPage /></Layout>} />
            <Route path="/voice" element={<Layout title="Voice"><VoicePage /></Layout>} />
            <Route path="/settings" element={<Layout title="Settings"><SettingsPage /></Layout>} />
            <Route path="/emergency" element={<Layout title="Emergency"><EmergencyPage /></Layout>} />
            <Route path="/history" element={<Layout title="History"><HistoryPage /></Layout>} />
          </Routes>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
