import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "@/components/Dashboard";
import AdminLogin from "./components/log-in/adminLog-in";
import AdminRegister from "./components/log-in/AdminRegister";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin/forgot-password" element={<div>Forgot Password Page (TBD)</div>} />
      </Routes>
    </Router>
  );
}

export default App;
