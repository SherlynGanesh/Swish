import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Login from "./Login";
import Register from "./Register";
import HomePage from "./HomePage";
import ProfileSettingsDashboard from "./ProfileDashboard";
import ExplorePage from "./explore/ExplorePage";

import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import AdminDashboard from "./AdminDashboard";


function LoginPage() {
  const navigate = useNavigate();

  return (
    <Login
      onGoToRegister={() => navigate("/register")}
      onGoToForgotPassword={() => navigate("/forgot-password")}
      onLoginSuccess={(user) =>
        navigate(user.role === "admin" ? "/admin" : "/home")
      }
    />
  );
}


function RegisterPage() {
  const navigate = useNavigate();

  return (
    <Register
      onGoToLogin={() => navigate("/login")}
      onRegistrationSuccess={(role) =>
        navigate(role === "admin" ? "/admin" : "/profile")
      }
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


function ProtectedRoute({ children, allowedRole }) {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const storedUser =
    localStorage.getItem("user") ||
    sessionStorage.getItem("user");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  let user;

  try {
    user = JSON.parse(storedUser || "{}");
  } catch {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/home" replace />;
  }

  return children;
}


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* First page */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Authentication */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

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

        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <ExplorePage />
            </ProtectedRoute>
          }
        />

        {/* Admin page */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Invalid routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;