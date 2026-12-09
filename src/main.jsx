
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Global NexusFlow CSS
import "./index.css";
import "./styles/theme.css";
import "./styles/components.css";
import "./styles/layout.css";

// Main application
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";

// Load saved theme before React renders
let savedTheme = "dark";

try {
  savedTheme =
    localStorage.getItem("nexusflow-theme") || "dark";
} catch {
  savedTheme = "dark";
}

// Apply theme globally
document.documentElement.setAttribute(
  "data-theme",
  savedTheme === "light" ? "light" : "dark"
);

// Support existing Tailwind dark: classes
document.documentElement.classList.toggle(
  "dark",
  savedTheme !== "light"
);

// Render React application
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
