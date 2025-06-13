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
import AdminProfile from "./components/log-in/admin-profile";

export default function AppRoutes({ isLoggedIn, setIsLoggedIn }) {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<AdminLogin setIsLoggedIn={setIsLoggedIn} />} />
      <Route path="/" element={<AdminLogin setIsLoggedIn={setIsLoggedIn} />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          isLoggedIn ? (
            <Dashboard setIsLoggedInId={setIsLoggedIn} />
          ) : (
            <Navigate to="/login" replace />
          )}
      />
      <Route
        path="/final-record"
        element={
            isLoggedIn ? <FinalRecord /> : <Navigate to="/login" replace />
          }
        />
      
    <Route
        path="/internship-form"
        element={
          isLoggedIn ? <InternshipForm /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/performance"
        element={
          isLoggedIn ? <Performance /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/placement-details"
        element={
          isLoggedIn ? (
            <PlacementDetails />
          ) : (
            <Navigate to="/login" replace />
          )}
      />
      <Route
        path="/role"
        element={
          isLoggedIn ? <Role /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/student-details"
        element={
          isLoggedIn ? <StudentDetails /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/student-onboard"
        element={
          isLoggedIn ? <StudentOnboard /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/profile"
        element={
          isLoggedIn ? <AdminProfile /> : <Navigate to="/login" replace />
        }
      />

      {/* Redirect any unknown route to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}