import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

const Landing = lazy(() => import("./pages/Landing"));
const FocusStudio = lazy(() => import("./pages/FocusStudio"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Settings = lazy(() => import("./pages/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));

function RouteFallback() {
  return (
    <div className="page-loader">
      <div className="spinner" />
      <span>Loading...</span>
    </div>
  );
}

function HomeRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="full-loader">
        <div className="spinner" />
        <span>Loading StudyFlow...</span>
      </div>
    );
  }

  return isAuthenticated ? <DashboardLayout /> : <Landing />;
}

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Root: Landing page when logged out, Dashboard hub when logged in */}
        <Route path="/" element={<HomeRoute />}>
          <Route index element={<Dashboard />} />
        </Route>

        {/* Protected Focus Studio route */}
        <Route
          path="/focus"
          element={
            <ProtectedRoute>
              <FocusStudio />
            </ProtectedRoute>
          }
        />

        {/* Public auth pages */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        {/* Protected workspace pages */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;
