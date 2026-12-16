
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Login from "./Login";
import Register from "./Register";
import HomePage from "./HomePage";
import ProfileSettingsDashboard from "./ProfileDashboard";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

function LoginPage() {
  const navigate = useNavigate();

  return (
    <Login
      onGoToRegister={() => navigate("/register")}
      onGoToForgotPassword={() => navigate("/forgot-password")}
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

function ForgotPasswordPage() {
  const navigate = useNavigate();

  return (
    <ForgotPassword
      onBackToLogin={() => navigate("/login")}
    />
  );
}

function ProtectedRoute({ children }) {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* First page */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Authentication */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* User pages */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileSettingsDashboard />
            </ProtectedRoute>
          }
        />

        {/* Invalid routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
