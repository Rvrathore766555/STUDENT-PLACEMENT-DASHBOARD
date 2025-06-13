import { Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import FinalRecord from "./components/FinalRecord";
import InternshipForm from "./components/InternshipForm";
import Performance from "./components/Performance";
import PlacementDetails from "./components/PlacementDetails";
import Role from "./components/Role";
import StudentDetails from "./components/studentdetails";
import StudentOnboard from "./components/StudentOnboard";
import AdminLogin from "./components/log-in/adminLog-in";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/final-record" element={<FinalRecord />} />
      <Route path="/internship-form" element={<InternshipForm />} />
      <Route path="/performance" element={<Performance />} />
      <Route path="/placement-details" element={<PlacementDetails />} />
      <Route path="/role" element={<Role />} />
      <Route path="/student-details" element={<StudentDetails />} />
      <Route path="/student-onboard" element={<StudentOnboard />} />
      <Route path="/" element={<AdminLogin />} /> {/* Default route */}
    </Routes>
  );
}