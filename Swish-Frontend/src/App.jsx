import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Login from "./Login";
import Register from "./Register";
import HomePage from "./HomePage";
import ProfileSettingsDashboard from "./ProfileDashboard";
import ExplorePage from "./explore/ExplorePage"; // Added

function LoginPage() {
  const navigate = useNavigate();

  return (
    <Login
      onGoToRegister={() => navigate("/register")}
      onLoginSuccess={() => navigate("/home")}
    />
  );
}

function RegisterPage() {
  const navigate = useNavigate();

  return (
    <Register
      onGoToLogin={() => navigate("/login")}
      onRegistrationSuccess={() => navigate("/profile")}
    />
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* First page when Swish opens */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Authentication */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* User pages */}
        <Route path="/home" element={<HomePage />} />
        <Route path="/profile" element={<ProfileSettingsDashboard />} />
        <Route path="/explore" element={<ExplorePage />} />

        {/* Invalid routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;