import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import PrivateRoute from "./components/PrivateRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function DashboardRouter() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === "ADMIN") return <AdminDashboard />;
  if (user.role === "STORE_OWNER") return <StoreOwnerDashboard />;
  return <UserDashboard />;
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute roles={["ADMIN", "USER", "STORE_OWNER"]}>
            <DashboardRouter />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
