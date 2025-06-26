"use client";

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Sector,
} from "recharts";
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
  BarChartIcon,
  BriefcaseBusiness,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Calendar,
  BookOpen,
  GraduationCap,
  Target,
  Clock,
  Star,
  Activity,
  PlusCircle,
  Zap,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import StudentDetails from "./studentdetails";
import StudentOnboard from "./StudentOnboard";
import Performance from "./Performance";
import PlacementDetails from "./PlacementDetails";
import FinalRecord from "./FinalRecord";
import Role from "./Role";
import AdminProfile from "./log-in/admin-profile";
import axios from "axios";

const internshipPieChartData = [
  { name: "Total Students", value: 0 },
  { name: "Active Internships", value: 0 },
  { name: "Completed Internships", value: 0 },
];

const placementPieChartData = [
  { name: "Total Placement Students", value: 0 },
  { name: "Placed Students", value: 0 },
  { name: "Not Placed Students", value: 0 },
];

const COLORS = [
  "#2dd4bf",
  "#38bdf8",
  "#4ade80",
  "#f59e0b",
  "#10b981",
  "#ef4444",
];

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
  index,
}) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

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

  // Fetch functions
  const fetchInternships = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/internships`, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200) {
        throw new Error(
          `Error: ${response.status} - ${
            response.data.message || "Failed to fetch internships"
          }`
        );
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
        throw new Error(
          `Error: ${response.status} - ${
            response.data.message || "Failed to fetch students"
          }`
        );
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
        throw new Error(
          `Error: ${response.status} - ${
            response.data.message || "Failed to fetch placements"
          }`
        );
      }
      setPlacements(
        Array.isArray(response.data.data) ? response.data.data : []
      );
    } catch (err) {
      console.error("Fetch placements error:", err.message);
      setError(err.message);
      setPlacements([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Navigation and state logic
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

  // Handler functions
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

  // Placement summary calculations
  const totalStudents = placements.length;
  const placedStudents = placements.filter(
    (p) => p.placementStatus === "Placed"
  ).length;
  const notPlacedStudents = placements.filter(
    (p) => p.placementStatus === "Not Placed"
  ).length;
  const totalInternshipStudents = internships.length;
  const activeInternships = students.filter((s) => !s.isCompleted).length;
  const completedInternships = students.filter((s) => s.isCompleted).length;

  // Log data for debugging
  useEffect(() => {
    console.log("Internship Data:", {
      totalInternshipStudents,
      activeInternships,
      completedInternships,
    });
    console.log("Placement Data:", {
      totalStudents,
      placedStudents,
      notPlacedStudents,
    });
  }, [internships, students, placements]);

  // Update pie chart data with actual values
  const updatedInternshipPieChartData = [
    { name: "Total Students", value: totalInternshipStudents },
    { name: "Active Internships", value: activeInternships },
    { name: "Completed Internships", value: completedInternships },
  ];

  const updatedPlacementPieChartData = [
    { name: "Total Placement Students", value: totalStudents },
    { name: "Placed Students", value: placedStudents },
    { name: "Not Placed Students", value: notPlacedStudents },
  ];

  // Check if chart data is valid (non-zero)
  const isInternshipChartValid = updatedInternshipPieChartData.some(
    (item) => item.value > 0
  );
  const isPlacementChartValid = updatedPlacementPieChartData.some(
    (item) => item.value > 0
  );

  // Stats cards
  const statsCards = [
    {
      title: "Total Students",
      value: totalInternshipStudents,
      change: "+2.5%",
      changeType: "positive",
      icon: <GraduationCap className="h-6 w-6" />,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      description: "Enrolled this semester",
    },
    {
      title: "Active Internships",
      value: activeInternships,
      change: "0%",
      changeType: "neutral",
      icon: <Briefcase className="h-6 w-6" />,
      gradient: "from-orange-500 to-orange-600",
      bgGradient: "from-orange-50 to-orange-100",
      description: "Currently ongoing",
    },
    {
      title: "Completed Internships",
      value: completedInternships,
      change: "+12.5%",
      changeType: "positive",
      icon: <Award className="h-6 w-6" />,
      gradient: "from-green-500 to-green-600",
      bgGradient: "from-green-50 to-green-100",
      description: "Successfully finished",
    },
  ];

  // Placement cards
  const placementCards = [
    {
      title: "Placement Students",
      value: totalStudents,
      change: "-5%",
      changeType: "negative",
      icon: <Target className="h-6 w-6" />,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      description: "Ready for placement",
    },
    {
      title: "Successfully Placed",
      value: placedStudents,
      change: "+50%",
      changeType: "positive",
      icon: <CheckCircle className="h-6 w-6" />,
      gradient: "from-emerald-500 to-emerald-600",
      bgGradient: "from-emerald-50 to-emerald-100",
      description: "Secured positions",
    },
    {
      title: "Seeking Placement",
      value: notPlacedStudents,
      change: "-25%",
      changeType: "positive",
      icon: <Clock className="h-6 w-6" />,
      gradient: "from-amber-500 to-amber-600",
      bgGradient: "from-amber-50 to-amber-100",
      description: "In progress",
    },
  ];

  // Recent activities
  const recentActivities = [
    {
      title: "New internship completed",
      description: "John Doe completed internship at TechCorp",
      time: "2h ago",
      type: "success",
      icon: <CheckCircle className="h-4 w-4" />,
    },
    {
      title: "Student placement update",
      description: "Sarah Smith got placed at InnovateLab",
      time: "4h ago",
      type: "info",
      icon: <Briefcase className="h-4 w-4" />,
    },
    {
      title: "New student registered",
      description: "Mike Johnson joined the program",
      time: "1d ago",
      type: "neutral",
      icon: <UserPlus className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 font-sans">
      <header className="bg-primary text-primary-foreground p-4 flex justify-between items-center shadow-lg sticky top-0 z-10 backdrop-blur-md">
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
                Logged in as:{" "}
                <span className="font-medium text-primary">{adminEmail}</span>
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
                          [
                            "student-details",
                            "fetch-details",
                            "performance",
                          ].includes(selectedView)
                            ? "bg-primary-800 text-accent-200 shadow-inner"
                            : "hover:bg-teal-600/50 hover:text-teal-200"
                        }`}
                        onClick={() =>
                          setIsInternshipMenuOpen(!isInternshipMenuOpen)
                        }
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
                          ["placement-details", "final-record"].includes(
                            selectedView
                          )
                            ? "bg-primary-800 text-accent-200 shadow-inner"
                            : "hover:bg-teal-600/50 hover:text-teal-200"
                        }`}
                        onClick={() =>
                          setIsPlacementMenuOpen(!isPlacementMenuOpen)
                        }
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
                      fourth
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

        <main className="flex-1 p-8 bg-transparent overflow-auto relative">
          {!selectedView && (
            <div className="space-y-8 max-w-7.5xl mx-auto">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-slate-800 mb-2">
                    Welcome back, Admin! 👋
                  </h2>
                  <p className="text-slate-600">
                    Here's what's happening with your students today.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800">
                    Student & Internship Overview
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {statsCards.map((card, index) => (
                    <Card
                      key={index}
                      className="group relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 bg-white/80 backdrop-blur-sm"
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${card.bgGradient} opacity-50`}
                      />
                      <CardHeader className="relative pb-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`p-3 rounded-xl bg-gradient-to-r ${card.gradient} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}
                          >
                            {card.icon}
                          </div>
                          {/* <Badge
                            variant={
                              card.changeType === "positive"
                                ? "default"
                                : card.changeType === "negative"
                                ? "destructive"
                                : "secondary"
                            }
                            className="flex items-center gap-1"
                          >
                            {card.changeType === "positive" ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : card.changeType === "negative" ? (
                              <TrendingDown className="h-3 w-3" />
                            ) : (
                              <Activity className="h-3 w-3" />
                            )}
                            {card.change}
                          </Badge> */}
                        </div>
                        <CardTitle className="text-sm font-medium text-slate-600 mt-4">
                          {card.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="relative pt-0">
                        <div className="space-y-2">
                          <p className="text-3xl font-bold text-slate-800">
                            {card.value}
                          </p>
                          <p className="text-sm text-slate-500">
                            {card.description}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg">
                    <Target className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-800">
                    Placement Statistics
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {placementCards.map((card, index) => (
                    <Card
                      key={index}
                      className="group relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 bg-white/80 backdrop-blur-sm"
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${card.bgGradient} opacity-50`}
                      />
                      <CardHeader className="relative pb-3">
                        <div className="flex items-center justify-between">
                          <div
                            className={`p-3 rounded-xl bg-gradient-to-r ${card.gradient} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}
                          >
                            {card.icon}
                          </div>
                          {/* <Badge
                            variant={
                              card.changeType === "positive"
                                ? "default"
                                : card.changeType === "negative"
                                ? "destructive"
                                : "secondary"
                            }
                            className="flex items-center gap-1"
                          >
                            {card.change}
                          </Badge> */}
                        </div>
                        <CardTitle className="text-sm font-medium text-slate-600 mt-4">
                          {card.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="relative pt-0">
                        <div className="space-y-2">
                          <p className="text-3xl font-bold text-slate-800">
                            {card.value}
                          </p>
                          <p className="text-sm text-slate-500">
                            {card.description}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg">
                        <BarChartIcon className="h-5 w-5 text-white" />
                      </div>
                      <CardTitle className="text-xl font-semibold text-slate-800">
                        Internship Overview
                      </CardTitle>
                    </div>
                    <p className="text-slate-600 text-sm">
                      Distribution of students in internship programs
                    </p>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="text-center text-slate-600">
                        Loading...
                      </div>
                    ) : error ? (
                      <div className="text-center text-red-600">
                        Error: {error}
                      </div>
                    ) : !isInternshipChartValid ? (
                      <div className="text-center text-slate-600">
                        No internship data available
                      </div>
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height={350}>
                          <PieChart>
                            <Pie
                              data={updatedInternshipPieChartData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={renderCustomizedLabel}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                              isAnimationActive={true}
                              animationDuration={800}
                              activeShape={({
                                cx,
                                cy,
                                innerRadius,
                                outerRadius,
                                startAngle,
                                endAngle,
                                fill,
                              }) => (
                                <g>
                                  <Sector
                                    cx={cx}
                                    cy={cy}
                                    innerRadius={innerRadius}
                                    outerRadius={outerRadius + 10}
                                    startAngle={startAngle}
                                    endAngle={endAngle}
                                    fill={fill}
                                    style={{
                                      filter:
                                        "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
                                    }}
                                  />
                                </g>
                              )}
                            >
                              {updatedInternshipPieChartData.map(
                                (entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={COLORS[index % COLORS.length]}
                                  />
                                )
                              )}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "white",
                                borderRadius: "8px",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                                border: "none",
                                padding: "8px",
                              }}
                              formatter={(value, name, props) => (
                                <div className="flex items-center gap-2">
                                  <span
                                    className="w-3 h-3 rounded-full"
                                    style={{
                                      backgroundColor:
                                        COLORS[props.dataKey % COLORS.length],
                                    }}
                                  ></span>
                                  <span>{`${name}: ${value} (${(
                                    (value /
                                      updatedInternshipPieChartData.reduce(
                                        (sum, item) => sum + item.value,
                                        0
                                      )) *
                                    100
                                  ).toFixed(1)}%)`}</span>
                                </div>
                              )}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-wrap gap-4 mt-6 text-sm font-medium">
                          {updatedInternshipPieChartData.map((item, index) => (
                            <span
                              key={index}
                              className="flex items-center px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors duration-200"
                            >
                              <span
                                className="w-3 h-3 rounded-full mr-2"
                                style={{
                                  backgroundColor:
                                    COLORS[index % COLORS.length],
                                }}
                              ></span>
                              {item.name}: {item.value}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg">
                        <BarChartIcon className="h-5 w-5 text-white" />
                      </div>
                      <CardTitle className="text-xl font-semibold text-slate-800">
                        Placement Overview
                      </CardTitle>
                    </div>
                    <p className="text-slate-600 text-sm">
                      Distribution of students in placement programs
                    </p>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="text-center text-slate-600">
                        Loading...
                      </div>
                    ) : error ? (
                      <div className="text-center text-red-600">
                        Error: {error}
                      </div>
                    ) : !isPlacementChartValid ? (
                      <div className="text-center text-slate-600">
                        No placement data available
                      </div>
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height={350}>
                          <PieChart>
                            <Pie
                              data={updatedPlacementPieChartData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={renderCustomizedLabel}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                              isAnimationActive={true}
                              animationDuration={800}
                              activeShape={({
                                cx,
                                cy,
                                innerRadius,
                                outerRadius,
                                startAngle,
                                endAngle,
                                fill,
                              }) => (
                                <g>
                                  <Sector
                                    cx={cx}
                                    cy={cy}
                                    innerRadius={innerRadius}
                                    outerRadius={outerRadius + 10}
                                    startAngle={startAngle}
                                    endAngle={endAngle}
                                    fill={fill}
                                    style={{
                                      filter:
                                        "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
                                    }}
                                  />
                                </g>
                              )}
                            >
                              {updatedPlacementPieChartData.map(
                                (entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={COLORS[(index + 3) % COLORS.length]}
                                  />
                                )
                              )}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "white",
                                borderRadius: "8px",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                                border: "none",
                                padding: "8px",
                              }}
                              formatter={(value, name, props) => (
                                <div className="flex items-center gap-2">
                                  <span
                                    className="w-3 h-3 rounded-full"
                                    style={{
                                      backgroundColor:
                                        COLORS[
                                          (props.dataKey + 3) % COLORS.length
                                        ],
                                    }}
                                  ></span>
                                  <span>{`${name}: ${value} (${(
                                    (value /
                                      updatedPlacementPieChartData.reduce(
                                        (sum, item) => sum + item.value,
                                        0
                                      )) *
                                    100
                                  ).toFixed(1)}%)`}</span>
                                </div>
                              )}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-wrap gap-4 mt-6 text-sm font-medium">
                          {updatedPlacementPieChartData.map((item, index) => (
                            <span
                              key={index}
                              className="flex items-center px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors duration-200"
                            >
                              <span
                                className="w-3 h-3 rounded-full mr-2"
                                style={{
                                  backgroundColor:
                                    COLORS[(index + 3) % COLORS.length],
                                }}
                              ></span>
                              {item.name}: {item.value}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-md relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-blue-50 opacity-30" />
                <CardHeader className="relative pb-4">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="p-3 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl shadow-md">
                      <BarChartIcon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-900">
                      Academic Progress
                    </CardTitle>
                  </div>
                  <p className="text-slate-600 text-sm font-medium">
                    Monitor student achievements in internships and placements
                  </p>
                </CardHeader>
                <CardContent className="space-y-8">
                  {isLoading ? (
                    <div className="text-center text-slate-600 font-medium animate-pulse">
                      Loading...
                    </div>
                  ) : error ? (
                    <div className="text-center text-red-600 font-medium">
                      Error: {error}
                    </div>
                  ) : totalInternshipStudents === 0 && totalStudents === 0 ? (
                    <div className="text-center text-slate-600 font-medium">
                      No progress data available
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4 group relative">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-full shadow-sm"
                              style={{ backgroundColor: COLORS[2] }} // Matches Completed Internships color
                            ></div>
                            <span className="text-base font-semibold text-slate-800">
                              Internship Completion Rate
                            </span>
                          </div>
                          <span className="text-base font-bold text-green-700">
                            {totalInternshipStudents > 0
                              ? `${(
                                  (completedInternships /
                                    totalInternshipStudents) *
                                  100
                                ).toFixed(1)}%`
                              : "0%"}
                          </span>
                        </div>
                        <div className="relative">
                          <Progress
                            value={
                              totalInternshipStudents > 0
                                ? (completedInternships /
                                    totalInternshipStudents) *
                                  100
                                : 0
                            }
                            className="h-3 rounded-full group-hover:shadow-lg transition-all duration-300 ease-out"
                            style={{ backgroundColor: "#e5e7eb" }}
                            indicatorColor={COLORS[2]} // Matches Completed Internships color
                          />
                          <div className="absolute -top-12 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-3 text-sm text-slate-700 shadow-xl border border-gray-100">
                            {totalInternshipStudents > 0
                              ? `${completedInternships} of ${totalInternshipStudents} students completed internships`
                              : "No internship data available"}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4 group relative">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-full shadow-sm"
                              style={{ backgroundColor: COLORS[4] }} // Matches Placed Students color
                            ></div>
                            <span className="text-base font-semibold text-slate-800">
                              Placement Success Rate
                            </span>
                          </div>
                          <span className="text-base font-bold text-blue-700">
                            {totalStudents > 0
                              ? `${(
                                  (placedStudents / totalStudents) *
                                  100
                                ).toFixed(1)}%`
                              : "0%"}
                          </span>
                        </div>
                        <div className="relative">
                          <Progress
                            value={
                              totalStudents > 0
                                ? (placedStudents / totalStudents) * 100
                                : 0
                            }
                            className="h-3 rounded-full group-hover:shadow-lg transition-all duration-300 ease-out"
                            style={{ backgroundColor: "#e5e7eb" }}
                            indicatorColor={COLORS[4]} // Matches Placed Students color
                          />
                          <div className="absolute -top-12 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-3 text-sm text-slate-700 shadow-xl border border-gray-100">
                            {totalStudents > 0
                              ? `${placedStudents} of ${totalStudents} students placed`
                              : "No placement data available"}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-md relative overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-blue-100 opacity-30 animate-in fade-in duration-1000" />
  <CardHeader className="relative pb-4">
    <div className="flex items-center gap-4 mb-3">
      <div className="p-3 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl shadow-md">
        <Zap className="h-6 w-6 text-white" />
      </div>
      <CardTitle className="text-2xl font-bold text-slate-900">
        Quick Actions
      </CardTitle>
    </div>
    <p className="text-slate-600 text-sm font-medium">
      Streamline your workflow with these essential tools
    </p>
  </CardHeader>
  <CardContent className="relative">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Button
        variant="outline"
        className="h-auto p-5 flex flex-col items-center gap-3 bg-white/80 border-indigo-200/50 text-slate-800 hover:bg-indigo-100 hover:shadow-lg hover:scale-105 transition-all duration-300 ease-out rounded-xl group relative"
        onClick={handleStudentOnboardClick}
      >
        <PlusCircle className="h-7 w-7 text-[#2dd4bf]" /> {/* Matches Total Students color */}
        <span className="text-sm font-semibold">Add Student</span>
        <div className="absolute -top-10 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-2 text-xs text-slate-700 shadow-xl border border-gray-100">
          Register a new student in the system
        </div>
      </Button>
      <Button
        variant="outline"
        className="h-auto p-5 flex flex-col items-center gap-3 bg-white/80 border-indigo-200/50 text-slate-800 hover:bg-indigo-100 hover:shadow-lg hover:scale-105 transition-all duration-300 ease-out rounded-xl group relative"
        onClick={handleStudentDetailsClick}
      >
        <FileText className="h-7 w-7 text-[#38bdf8]" /> {/* Matches Active Internships color */}
        <span className="text-sm font-semibold">View Details</span>
        <div className="absolute -top-10 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-2 text-xs text-slate-700 shadow-xl border border-gray-100">
          Access detailed student information
        </div>
      </Button>
      <Button
        variant="outline"
        className="h-auto p-5 flex flex-col items-center gap-3 bg-white/80 border-indigo-200/50 text-slate-800 hover:bg-indigo-100 hover:shadow-lg hover:scale-105 transition-all duration-300 ease-out rounded-xl group relative"
        onClick={handlePerformanceClick}
      >
        <BarChartIcon className="h-7 w-7 text-[#4ade80]" /> {/* Matches Completed Internships color */}
        <span className="text-sm font-semibold">Performance</span>
        <div className="absolute -top-10 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-2 text-xs text-slate-700 shadow-xl border border-gray-100">
          Analyze student performance metrics
        </div>
      </Button>
      <Button
        variant="outline"
        className="h-auto p-5 flex flex-col items-center gap-3 bg-white/80 border-indigo-200/50 text-slate-800 hover:bg-indigo-100 hover:shadow-lg hover:scale-105 transition-all duration-300 ease-out rounded-xl group relative"
        onClick={handlePlacementDetailsClick}
      >
        <Briefcase className="h-7 w-7 text-[#10b981]" /> {/* Matches Placed Students color */}
        <span className="text-sm font-semibold">Placements</span>
        <div className="absolute -top-10 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-white rounded-lg p-2 text-xs text-slate-700 shadow-xl border border-gray-100">
          Manage placement records and outcomes
        </div>
      </Button>
    </div>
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
            <StudentOnboard
              icon={<UserPlus className="h-6 w-6 text-teal-400" />}
            />
          )}
          {selectedView === "performance" && (
            <Performance
              icon={<BarChartIcon className="h-6 w-6 text-teal-400" />}
            />
          )}
          {selectedView === "placement-details" && (
            <PlacementDetails
              icon={<BriefcaseBusiness className="h-6 w-6 text-teal-400" />}
            />
          )}
          {selectedView === "final-record" && (
            <FinalRecord
              icon={<CheckCircle className="h-6 w-6 text-teal-400" />}
            />
          )}
          {selectedView === "role" && <Role />}
          {selectedView === "profile" && (
            <AdminProfile setIsLoggedIn={setIsLoggedIn} />
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
