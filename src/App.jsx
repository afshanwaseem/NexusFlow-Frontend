import { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

// Shared layout
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import AppFooter from "./components/layout/AppFooter";
import RequireScreen from "./components/layout/RequireScreen";

// Authentication
import LoginPage from "./pages/Login/page";
import SignupPage from "./pages/Signup/page";
import { useAuth } from "./context/AuthContext";

// Screens
import OverviewPage from "./pages/Overview/page";
import WarehouseDetailPage from "./pages/WarehouseDetail/page";
import TransferRecommendationsPage from "./pages/TransferRecommendations/page";
import AnomalyAlertsPage from "./pages/AnomalyAlerts/page";
import ReportsHistoryPage from "./pages/Reports/page";
import ConfigurationPage from "./pages/Configuration/page";

import { SCREENS, homePath } from "./config/roles";

/* Signed-in application frame: sidebar, topbar, content, footer. */
function Shell() {
  const navigate = useNavigate();
  const { role } = useAuth();

  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newTransferRequest, setNewTransferRequest] = useState(0);

  const handleNewTransfer = () => {
    navigate("/");
    setNewTransferRequest(prev => prev + 1);
  };

  const overview = (
    <RequireScreen screen="overview">
      <OverviewPage
        role={role}
        query={search}
        setQuery={setSearch}
        newTransferRequest={newTransferRequest}
        onNavigate={key => navigate(SCREENS[key]?.path || "/")}
      />
    </RequireScreen>
  );

  return (
    <div className="nf-shell-app">
      <Sidebar
        role={role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNewTransfer={handleNewTransfer}
      />

      <div className="nf-shell-main">
        <Topbar
          search={search}
          onSearchChange={setSearch}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="nf-shell-route-content">
          <Routes>
            <Route path="/" element={overview} />
            <Route path="/inventory-map" element={overview} />
            <Route path="/stock-levels" element={<RequireScreen screen="detail"><WarehouseDetailPage /></RequireScreen>} />
            <Route path="/recommendations" element={<RequireScreen screen="transfers"><TransferRecommendationsPage /></RequireScreen>} />
            <Route path="/shipments" element={<Navigate to="/recommendations" replace />} />
            <Route path="/anomaly-alerts" element={<RequireScreen screen="alerts"><AnomalyAlertsPage role={role} /></RequireScreen>} />
            <Route path="/reports" element={<RequireScreen screen="reports"><ReportsHistoryPage /></RequireScreen>} />
            <Route path="/settings" element={<RequireScreen screen="configuration"><ConfigurationPage /></RequireScreen>} />
            <Route path="*" element={<Navigate to={homePath(role)} replace />} />
          </Routes>

          <AppFooter />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="*"
        element={user ? <Shell /> : <RequireScreen><Shell /></RequireScreen>}
      />
    </Routes>
  );
}
