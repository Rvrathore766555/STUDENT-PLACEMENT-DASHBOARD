import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { jwtDecode } from "jwt-decode";
import {
  Menu,
  User,
  LogOut,
  ChevronDown,
  Users,
  Briefcase,
  Award,
  Bell,
  FileText,
  UserPlus,
  BarChart as BarChartIcon,
  BriefcaseBusiness,
  CheckCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import StudentDetails from "./studentdetails";
import StudentOnboard from "./StudentOnboard";
import Performance from "./Performance";
import PlacementDetails from "./PlacementDetails";
import FinalRecord from "./FinalRecord";
import Role from "./Role";
import AdminProfile from "./log-in/admin-profile";
import axios from "axios";

function Dashboard({ setIsLoggedIn, children }) {
  const [adminEmail, setAdminEmail] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedView, setSelectedView] = useState(null);
  const [isInternshipMenuOpen, setIsInternshipMenuOpen] = useState(false);
  const [isPlacementMenuOpen, setIsPlacementMenuOpen] = useState(false);
  const [internships, setInternships] = useState([]);
  const [students, setStudents] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const API_BASE_URL = "http://localhost:5000/api";

  // Fetch functions (unchanged)
  const fetchInternships = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/internships`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        throw new Error(`Error: ${response.status} - ${response.data.message || "Failed to fetch internships"}`);
      }
      setInternships(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch internships error:", err.message);
      setError(err.message);
      setInternships([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/students`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        throw new Error(`Error: ${response.status} - ${response.data.message || "Failed to fetch students"}`);
      }
      setStudents(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (err) {
      console.error("Fetch students error:", err.message);
      setError(err.message);
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPlacements = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/placements`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(`Failed to fetch placement data: ${errorData.error}`);
        } else {
          const text = await response.text();
          throw new Error(`Non-JSON response: ${text}`);
        }
      }
      const data = await response.data;
      if (data.success && Array.isArray(data.data)) {
        setPlacements(data.data);
      } else {
        throw new Error("Invalid data format from API");
      }
    } catch (err) {
      console.error("Fetch placements error:", err.message);
      setError(err.message);
      setPlacements([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Navigation and state logic (unchanged)
  const pathToView = {
    "/dashboard": null,
    "/student-details": "student-details",
    "/student-onboard": "fetch-details",
    "/performance": "performance",
    "/placement-details": "placement-details",
    "/final-record": "final-record",
    "/role": "role",
    "/profile": "profile",
  };

  useEffect(() => {
    const view = pathToView[location.pathname] || null;
    setSelectedView(view);
    if (["student-details", "fetch-details", "performance"].includes(view)) {
      setIsInternshipMenuOpen(true);
      setIsPlacementMenuOpen(false);
    } else if (["placement-details", "final-record"].includes(view)) {
      setIsInternshipMenuOpen(false);
      setIsPlacementMenuOpen(true);
    } else {
      setIsInternshipMenuOpen(false);
      setIsPlacementMenuOpen(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setAdminEmail(decoded.email || "");
      } catch (err) {
        console.error("Token decode error:", err);
      }
    }
  }, []);

  useEffect(() => {
    fetchInternships();
    fetchStudents();
    fetchPlacements();
  }, []);

  useEffect(() => {
    if (selectedView === "student-details") {
      fetchInternships();
    } else if (selectedView === "fetch-details") {
      fetchStudents();
    } else if (selectedView === "placement-details") {
      fetchPlacements();
    }
  }, [selectedView]);

  const handleStudentDetailsClick = () => {
    setSelectedView("student-details");
    navigate("/student-details");
  };

  const handleStudentOnboardClick = () => {
    setSelectedView("fetch-details");
    navigate("/student-onboard");
  };

  const handlePerformanceClick = () => {
    setSelectedView("performance");
    navigate("/performance");
  };

  const handlePlacementDetailsClick = () => {
    setSelectedView("placement-details");
    navigate("/placement-details");
  };

  const handleFinalRecordClick = () => {
    setSelectedView("final-record");
    navigate("/final-record");
  };

  const handleRoleClick = () => {
    setSelectedView("role");
    navigate("/role");
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsLoggedIn(false);
    navigate("/login");
  };

  // Calculate placement summary
  const totalStudents = placements.length;
  const placedStudents = placements.filter((p) => p.placementStatus === "Placed").length;
  const notPlacedStudents = placements.filter((p) => p.placementStatus === "Not Placed").length;

  // Chart configuration
  const chartConfig = {
    TotalStudents: {
      label: "Total Students",
      color: "#2dd4bf",
    },
    ActiveInternships: {
      label: "Active Internships",
      color: "#38bdf8",
    },
    CompletedInternships: {
      label: "Completed Internships",
      color: "#4ade80",
    },
    TotalPlacementStudents: {
      label: "Total Placement Students",
      color: "#f59e0b",
    },
    PlacedStudents: {
      label: "Placed Students",
      color: "#10b981",
    },
    NotPlacedStudents: {
      label: "Not Placed Students",
      color: "#ef4444",
    },
  };

  // Chart data
  const chartData = [
    {
      name: "Overview",
      TotalStudents: internships.length,
      ActiveInternships: students.filter((s) => !s.isCompleted).length,
      CompletedInternships: students.filter((s) => s.isCompleted).length,
      TotalPlacementStudents: totalStudents,
      PlacedStudents: placedStudents,
      NotPlacedStudents: notPlacedStudents,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/50 font-sans">
      <header className="bg-primary text-primary-foreground p-4 flex justify-between items-center shadow-lg sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-gray-600/50 hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-full backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu className="h-6 w-6" />
          </Button>
          <h1 className="text-2xl font-bold tracking-tight animate-in fade-in">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-gray-600/50 hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-full backdrop-blur-sm"
          >
            <Bell className="h-5 w-5 animate-pulse" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 border-gray-200/50 bg-gray-800/50 text-primary-foreground hover:bg-gray-700/50 hover:shadow-xl transition-all duration-300 ease-in-out-quart rounded-full px-4 py-2 transform hover:scale-105 backdrop-blur-sm"
              >
                <User className="h-5 w-5" />
                <span>Admin</span>
                <ChevronDown className="h-4 w-4 transition-transform duration-300 ease-in-out-quart" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="mt-2 animate-in slide-in-from-top">
              <div className="px-4 py-2 text-sm text-muted-foreground">
                Logged in as: <span className="font-medium text-primary">{adminEmail}</span>
              </div>
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={() => navigate("/profile")}
              >
                <User className="h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Log-Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`bg-primary text-primary-foreground p-6 transition-all duration-500 ease-in-out-back ${
            isSidebarOpen ? "w-64" : "w-16"
          } shadow-xl backdrop-blur-md`}
        >
          <nav>
            <ul className="space-y-4">
              {isSidebarOpen ? (
                <>
                  <li>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 rounded-lg px-3 py-2 text-white font-semibold transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md ${
                        selectedView === null
                          ? "bg-primary-800 text-accent-200 shadow-inner"
                          : "hover:bg-teal-600/50 hover:text-teal-200"
                      }`}
                      onClick={() => {
                        setSelectedView(null);
                        navigate("/dashboard");
                      }}
                    >
                      <Award className="h-5 w-5 text-teal-400" />
                      Dashboard
                    </Button>
                  </li>
                  <li>
                    <div>
                      <Button
                        variant="ghost"
                        className={`w-full justify-between items-center rounded-lg px-3 py-2 text-white font-semibold transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md ${
                          ["student-details", "fetch-details", "performance"].includes(selectedView)
                            ? "bg-primary-800 text-accent-200 shadow-inner"
                            : "hover:bg-teal-600/50 hover:text-teal-200"
                        }`}
                        onClick={() => setIsInternshipMenuOpen(!isInternshipMenuOpen)}
                      >
                        <div className="flex items-center gap-3">
                          <Users className="h-5 w-5 text-teal-400" />
                          Internship
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 text-teal-400 transition-transform duration-300 ease-in-out-quart ${
                            isInternshipMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                      {isInternshipMenuOpen && (
                        <ul className="mt-2 space-y-2 pl-4 border-l-2 border-primary-600/30">
                          <li>
                            <Button
                              variant="ghost"
                              className={`w-full justify-start text-white font-medium transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5 ${
                                selectedView === "student-details"
                                  ? "bg-primary-800 text-accent-200 shadow-inner"
                                  : "hover:bg-teal-600/50 hover:text-teal-200"
                              }`}
                              onClick={handleStudentDetailsClick}
                            >
                              <FileText className="h-4 w-4 text-teal-400 mr-2" />
                              <span>Student Details</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className={`w-full justify-start text-white font-medium transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5 ${
                                selectedView === "fetch-details"
                                  ? "bg-primary-800 text-accent-200 shadow-inner"
                                  : "hover:bg-teal-600/50 hover:text-teal-200"
                              }`}
                              onClick={handleStudentOnboardClick}
                            >
                              <UserPlus className="h-4 w-4 text-teal-400 mr-2" />
                              <span>Student Onboard</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className={`w-full justify-start text-white font-medium transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5 ${
                                selectedView === "performance"
                                  ? "bg-primary-800 text-accent-200 shadow-inner"
                                  : "hover:bg-teal-600/50 hover:text-teal-200"
                              }`}
                              onClick={handlePerformanceClick}
                            >
                              <BarChartIcon className="h-4 w-4 text-teal-400 mr-2" />
                              <span>Performance</span>
                            </Button>
                          </li>
                        </ul>
                      )}
                    </div>
                  </li>
                  <li>
                    <div>
                      <Button
                        variant="ghost"
                        className={`w-full justify-between rounded-lg px-3 py-2 text-white font-semibold transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md ${
                          ["placement-details", "final-record"].includes(selectedView)
                            ? "bg-primary-800 text-accent-200 shadow-inner"
                            : "hover:bg-teal-600/50 hover:text-teal-200"
                        }`}
                        onClick={() => setIsPlacementMenuOpen(!isPlacementMenuOpen)}
                      >
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-5 w-5 text-teal-400" />
                          Placement
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 text-teal-400 transition-transform duration-300 ease-in-out-quart ${
                            isPlacementMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                      {isPlacementMenuOpen && (
                        <ul className="mt-2 space-y-2 pl-4 border-l-2 border-primary-600/30">
                          <li>
                            <Button
                              variant="ghost"
                              className={`w-full justify-start text-white font-medium transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5 ${
                                selectedView === "placement-details"
                                  ? "bg-primary-800 text-accent-200 shadow-inner"
                                  : "hover:bg-teal-600/50 hover:text-teal-200"
                              }`}
                              onClick={handlePlacementDetailsClick}
                            >
                              <BriefcaseBusiness className="h-4 w-4 text-teal-400 mr-2" />
                              <span>Placement Details</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className={`w-full justify-start text-white font-medium transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5 ${
                                selectedView === "final-record"
                                  ? "bg-primary-800 text-accent-200 shadow-inner"
                                  : "hover:bg-teal-600/50 hover:text-teal-200"
                              }`}
                              onClick={handleFinalRecordClick}
                            >
                              <CheckCircle className="h-4 w-4 text-teal-400 mr-2" />
                              <span>Final Record</span>
                            </Button>
                          </li>
                        </ul>
                      )}
                    </div>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-3 rounded-lg px-3 py-2 text-white font-semibold transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md ${
                        selectedView === "role"
                          ? "bg-primary-800 text-accent-200 shadow-inner"
                          : "hover:bg-teal-600/50 hover:text-teal-200"
                      }`}
                      onClick={handleRoleClick}
                    >
                      <Users className="h-5 w-5 text-teal-400" />
                      Roles
                    </Button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`hover:bg-teal-600/50 hover:text-teal-200 hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm ${
                        selectedView === null
                          ? "bg-primary-800 text-accent-200 shadow-inner"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedView(null);
                        navigate("/dashboard");
                      }}
                    >
                      <Award className="h-5 w-5 text-teal-400" />
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`hover:bg-teal-600/50 hover:text-teal-200 hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm ${
                        selectedView === "student-details"
                          ? "bg-primary-800 text-accent-200 shadow-inner"
                          : ""
                      }`}
                      onClick={handleStudentDetailsClick}
                    >
                      <FileText className="h-5 w-5 text-teal-400" />
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`hover:bg-teal-600/50 hover:text-teal-200 hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm ${
                        selectedView === "placement-details"
                          ? "bg-primary-800 text-accent-200 shadow-inner"
                          : ""
                      }`}
                      onClick={handlePlacementDetailsClick}
                    >
                      <BriefcaseBusiness className="h-5 w-5 text-teal-400" />
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`hover:bg-teal-600/50 hover:text-teal-200 hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm ${
                        selectedView === "role"
                          ? "bg-primary-800 text-accent-200 shadow-inner"
                          : ""
                      }`}
                      onClick={handleRoleClick}
                    >
                      <Users className="h-5 w-5 text-teal-400" />
                    </Button>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </aside>

        <main className="flex-1 p-6 bg-transparent overflow-auto relative">
          {!selectedView && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                      <Users className="h-5 w-5 text-teal-400 animate-bounce" />
                      Total Students
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-primary-600 animate-pulse">
                      {internships.length}
                    </p>
                  </CardContent>
                </Card>
                <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-teal-400 animate-bounce" />
                      Active Internships
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-primary-600 animate-pulse">
                      {students.filter((s) => !s.isCompleted).length}
                    </p>
                  </CardContent>
                </Card>
                <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                      <Award className="h-5 w-5 text-teal-400 animate-bounce" />
                      Completed Internships
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-primary-600 animate-pulse">
                      {students.filter((s) => s.isCompleted).length}
                    </p>
                  </CardContent>
                </Card>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                      <Users className="h-5 w-5 text-teal-400 animate-bounce" />
                      Total Placement Students
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-primary-600 animate-pulse">
                      {totalStudents}
                    </p>
                  </CardContent>
                </Card>
                <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-400 animate-bounce" />
                      Placed Students
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-green-600 animate-pulse">
                      {placedStudents}
                    </p>
                  </CardContent>
                </Card>
                <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-red-400 animate-bounce" />
                      Not Placed Students
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-red-600 animate-pulse">
                      {notPlacedStudents}
                    </p>
                  </CardContent>
                </Card>
              </div>
              <Card className="card-hover border-primary-100/50 backdrop-blur-md mt-8">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                    <BarChartIcon className="h-5 w-5 text-teal-400 animate-bounce" />
                    Internship & Placement Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="w-full h-[400px]">
                    <RechartsBarChart
                      data={chartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" stroke="#4b5563" />
                      <YAxis stroke="#4b5563" />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar dataKey="TotalStudents" fill="var(--color-TotalStudents)" />
                      <Bar dataKey="ActiveInternships" fill="var(--color-ActiveInternships)" />
                      <Bar dataKey="CompletedInternships" fill="var(--color-CompletedInternships)" />
                      <Bar dataKey="TotalPlacementStudents" fill="var(--color-TotalPlacementStudents)" />
                      <Bar dataKey="PlacedStudents" fill="var(--color-PlacedStudents)" />
                      <Bar dataKey="NotPlacedStudents" fill="var(--color-NotPlacedStudents)" />
                    </RechartsBarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          )}
          {selectedView === "student-details" && (
            <StudentDetails
              internships={internships}
              fetchInternships={fetchInternships}
              setIsInternshipMenuOpen={setIsInternshipMenuOpen}
              isLoading={isLoading}
              error={error}
              icon={<FileText className="h-6 w-6 text-teal-400" />}
            />
          )}
          {selectedView === "fetch-details" && (
            <StudentOnboard icon={<UserPlus className="h-6 w-6 text-teal-400" />} />
          )}
          {selectedView === "performance" && (
            <Performance icon={<BarChartIcon className="h-6 w-6 text-teal-400" />} />
          )}
          {selectedView === "placement-details" && (
            <PlacementDetails icon={<BriefcaseBusiness className="h-6 w-6 text-teal-400" />} />
          )}
          {selectedView === "final-record" && (
            <FinalRecord icon={<CheckCircle className="h-6 w-6 text-teal-400" />} />
          )}
          {selectedView === "role" && <Role />}
          {selectedView === "profile" && <AdminProfile setIsLoggedIn={setIsLoggedIn} />}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;