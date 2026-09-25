import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { AppProvider, useAppContext } from "./context/AppContext";
import Sidebar from "./components/Layout/Sidebar";
import Header from "./components/Layout/Header";

import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import VoicePage from "./pages/VoicePage";
import SettingsPage from "./pages/SettingsPage";
import EmergencyPage from "./pages/EmergencyPage";
import HistoryPage from "./pages/HistoryPage";
import FlowPage from "./pages/FlowPage";

// Layout wrapper
function Layout({ children, title }: { children: React.ReactNode, title: string }) {
  const { language } = useAppContext();
  const location = useLocation();
  const isEmergencyPage = location.pathname === "/emergency";

  const label = {
    hi: "आपातकाल",
    mr: "आणीबाणी",
    ta: "அவசரம்",
    bn: "জরুরী",
  }[language] || "Emergency";

  return (
    <div className="workspace" style={{ position: "relative" }}>
      <Header title={title} />
      {children}
      {!isEmergencyPage && (
        <Link
          to="/emergency"
          id="floating-emergency-fab"
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            background: "var(--danger)",
            color: "#fff",
            border: "none",
            borderRadius: "50px",
            padding: "12px 20px",
            fontWeight: "bold",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 4px 16px rgba(220,53,69,0.4)",
            cursor: "pointer",
            zIndex: 1000,
            textDecoration: "none",
            transition: "transform 0.2s ease, background-color 0.2s ease",
          }}
        >
          <span>🚨</span>
          <span>{label} (112)</span>
        </Link>
      )}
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
            <Route path="/flow" element={<Layout title="System Flow"><FlowPage /></Layout>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
