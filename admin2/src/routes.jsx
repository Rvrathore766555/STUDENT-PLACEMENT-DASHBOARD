import { Route, Routes, Navigate } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import FinalRecord from "./components/FinalRecord";
import InternshipForm from "./components/InternshipForm";
import Performance from "./components/Performance";
import PlacementDetails from "./components/PlacementDetails";
import Role from "./components/Role";
import StudentDetails from "./components/studentdetails";
import StudentOnboard from "./components/StudentOnboard";
import AdminLogin from "./components/log-in/adminLog-in";

export default function AppRoutes({ isLoggedIn, setIsLoggedIn, checkTokenExpiry, startSessionTimer, handleLogout }) {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<AdminLogin setIsLoggedIn={setIsLoggedIn} startSessionTimer={startSessionTimer} />} />
      <Route path="/" element={<AdminLogin setIsLoggedIn={setIsLoggedIn} startSessionTimer={startSessionTimer} />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          isLoggedIn && !checkTokenExpiry() ? (
            <Dashboard setIsLoggedIn={setIsLoggedIn} handleLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/final-record"
        element={
          isLoggedIn && !checkTokenExpiry() ? <FinalRecord /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/internship-form"
        element={
          isLoggedIn && !checkTokenExpiry() ? <InternshipForm /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/performance"
        element={
          isLoggedIn && !checkTokenExpiry() ? <Performance /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/placement-details"
        element={
          isLoggedIn && !checkTokenExpiry() ? <PlacementDetails /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/role"
        element={
          isLoggedIn && !checkTokenExpiry() ? <Role /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/student-details"
        element={
          isLoggedIn && !checkTokenExpiry() ? <StudentDetails /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/student-onboard"
        element={
          isLoggedIn && !checkTokenExpiry() ? <StudentOnboard /> : <Navigate to="/login" replace />
        }
      />

      {/* Redirect any unknown route to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}