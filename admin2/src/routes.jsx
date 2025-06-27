import { Route, Routes, Navigate, Outlet } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import FinalRecord from "./components/FinalRecord";
import Performance from "./components/Performance";
import PlacementDetails from "./components/PlacementDetails";
import Role from "./components/Role";
import StudentOnboard from "./components/StudentOnboard";
import StudentDetails from "./components/studentdetails"; // Added
import AdminLogin from "./components/log-in/adminLog-in";
import AdminProfile from "./components/log-in/admin-profile";
import Notifications from "./components/Notifications";

function ProtectedRoute({ isLoggedIn, children }) {
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function DashboardLayout({ isLoggedIn, setIsLoggedIn }) {
  return (
    <ProtectedRoute isLoggedIn={isLoggedIn}>
      <Dashboard setIsLoggedIn={setIsLoggedIn}>
        <Outlet />
      </Dashboard>
    </ProtectedRoute>
  );
}

export default function AppRoutes({ isLoggedIn, setIsLoggedIn }) {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<AdminLogin setIsLoggedIn={setIsLoggedIn} />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Protected routes under Dashboard layout */}
      <Route element={<DashboardLayout isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />}>
        <Route path="/dashboard" element={null} />
        <Route path="/final-record" element={<FinalRecord />} />
        <Route path="/performance" element={<Performance />} />
        <Route path="/placement-details" element={<PlacementDetails />} />
        <Route path="/role" element={<Role />} />
        <Route path="/student-onboard" element={<StudentOnboard />} />
        <Route path="/profile" element={<AdminProfile setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/student-details" element={<StudentDetails />} /> {/* Updated */}
        <Route path="/notifications" element={<Notifications />} />
      </Route>

      <Route path="/logout" element={<Navigate to="/login" replace />} />

      {/* Catch-all route */}
      <Route
        path="*"
        element={
          isLoggedIn ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        }
      />
    </Routes>
  );
}