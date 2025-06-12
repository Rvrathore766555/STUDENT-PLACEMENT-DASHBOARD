import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StudentDetails from "./studentdetails";
import StudentOnboard from "./StudentOnboard";
import InternshipForm from "./InternshipForm";
import Performance from "./Performance";
import PlacementDetails from "./PlacementDetails";
import FinalRecord from "./FinalRecord";
import axios from "axios";

function Dashboard() {
  const [adminEmail, setAdminEmail] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedView, setSelectedView] = useState(null);
  const [isInternshipMenuOpen, setIsInternshipMenuOpen] = useState(false);
  const [isPlacementMenuOpen, setIsPlacementMenuOpen] = useState(false);
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(false); // Add loading state
  const [error, setError] = useState(null); // Add error state

  const navigate = useNavigate();
  const API_BASE_URL = "http://localhost:5000/api/internships";

  const fetchInternships = async () => {
    setIsLoading(true); // Set loading to true before fetching
    setError(null); // Reset error state
    try {
      const response = await axios.get(API_BASE_URL, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.status !== 200)
        throw new Error(
          `Error: ${response.status} - ${
            response.data.message || "Failed to fetch internships"
          }`
        );
      const data = response.data.data;
      setInternships(data);
    } catch (err) {
      console.error(err.message);
      setError(err.message); // Set error state
      setInternships([]);
    } finally {
      setIsLoading(false); // Set loading to false after fetching
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.email) {
          setAdminEmail(decoded.email);
        }
      } catch (err) {
        console.error("Error decoding token:", err);
      }
    }
  }, []);

  useEffect(() => {
    fetchInternships();
  }, []);

  useEffect(() => {
    if (selectedView === "student-details") {
      fetchInternships();
    }
  }, [selectedView]);

  const handleStudentDetailsClick = () => {
    setSelectedView("student-details");
  };

  const handleStudentOnboardClick = () => {
    setSelectedView("fetch-details");
  };

  const handlePerformanceClick = () => {
    setSelectedView("performance");
  };

  const handlePlacementDetailsClick = () => {
    setSelectedView("placement-details");
  };

  const handleFinalRecordClick = () => {
    setSelectedView("final-record");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/50 font-sans">
      <header className="bg-gradient-to-r from-primary-900 to-primary-700 text-primary-foreground p-4 flex justify-between items-center shadow-lg sticky top-0 z-50 backdrop-blur-md">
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
                onClick={() => navigate("/login")}
              >
                <User className="h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={() => {
                  localStorage.removeItem("adminToken");
                  navigate("/login");
                }}
              >
                <LogOut className="h-4 w-4 text-destructive" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`bg-gradient-to-b from-primary-900 to-primary-800 text-primary-foreground p-6 transition-all duration-500 ease-in-out-back ${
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
                      className="w-full justify-start gap-3 rounded-lg px-3 py-2 text-white font-semibold hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md"
                      onClick={() => setSelectedView(null)}
                    >
                      <Award className="h-5 w-5 text-accent-400" />
                      Dashboard
                    </Button>
                  </li>
                  <li>
                    <div>
                      <Button
                        variant="ghost"
                        className="w-full justify-between items-center rounded-lg px-3 py-2 text-white font-semibold hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md"
                        onClick={() =>
                          setIsInternshipMenuOpen(!isInternshipMenuOpen)
                        }
                      >
                        <div className="flex items-center gap-3">
                          <Users className="h-5 w-5 text-accent-400" />
                          Internship
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 text-accent-400 transition-transform duration-300 ease-in-out-quart ${
                            isInternshipMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                      {isInternshipMenuOpen && (
                        <ul className="mt-2 space-y-2 pl-4 border-l-2 border-primary-600/30">
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
                              onClick={handleStudentDetailsClick}
                            >
                              <Users className="h-4 w-4 text-accent-400 mr-2" />
                              <span>Student Details</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
                              onClick={handleStudentOnboardClick}
                            >
                              <Users className="h-4 w-4 text-accent-400 mr-2" />
                              <span>Student Onboard</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
                              onClick={handlePerformanceClick}
                            >
                              <Users className="h-4 w-4 text-accent-400 mr-2" />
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
                        className="w-full justify-between rounded-lg px-3 py-2 text-white font-semibold hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md"
                        onClick={() =>
                          setIsPlacementMenuOpen(!isPlacementMenuOpen)
                        }
                      >
                        <div className="flex items-center gap-3">
                          <Briefcase className="h-5 w-5 text-accent-400" />
                          Placement
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 text-accent-400 transition-transform duration-300 ease-in-out-quart ${
                            isPlacementMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                      {isPlacementMenuOpen && (
                        <ul className="mt-2 space-y-2 pl-4 border-l-2 border-primary-600/30">
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
                              onClick={handlePlacementDetailsClick}
                            >
                              <span className="ml-3">Placement Details</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform-back hover:shadow-md text-sm py-1.5"
                              onClick={handleFinalRecordClick}
                            >
                              <span className="ml-3">Final Record</span>
                            </Button>
                          </li>
                        </ul>
                      )}
                    </div>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 rounded-lg px-3 py-2 text-white font-semibold hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md"
                    >
                      <Users className="h-5 w-5 text-accent-400" />
                      Role
                    </Button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-primary-700/50 hover:text-white hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm"
                      onClick={() => setSelectedView(null)}
                    >
                      <Award className="h-5 w-5 text-accent-400" />
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-primary-700/50 hover:text-white hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm"
                      onClick={handleStudentDetailsClick}
                    >
                      <Users className="h-5 w-5 text-accent-400" />
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-primary-700/50 hover:text-white hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm"
                      onClick={() => setSelectedView("placement")}
                    >
                      <Briefcase className="h-5 w-5 text-accent-400" />
                    </Button>
                  </li>
                  <li>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-primary-700/50 hover:text-white hover:scale-110 transition-all duration-300 ease-in-out-quart rounded-lg backdrop-blur-sm"
                      onClick={() => setSelectedView("role")}
                    >
                      <Users className="h-5 w-5 text-accent-400" />
                    </Button>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </aside>

        <main className="flex-1 p-6 bg-transparent overflow-auto relative">
          {!selectedView && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                    <Users className="h-5 w-5 text-accent-400 animate-bounce" />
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
                    <Briefcase className="h-5 w-5 text-accent-400 animate-bounce" />
                    Active Internships
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary-600 animate-pulse">
                    {internships.filter((i) => i.alignedInternship).length}
                  </p>
                </CardContent>
              </Card>
              <Card className="card-hover border-primary-100/50 backdrop-blur-md">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-primary-900 flex items-center gap-2">
                    <Award className="h-5 w-5 text-accent-400 animate-bounce" />
                    Completed Internships
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary-600 animate-pulse">
                    {
                      internships.filter(
                        (i) => i.hrRound === "Yes" && i.techRound === "Yes"
                      ).length
                    }
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
          {selectedView === "student-details" && (
            <StudentDetails
              internships={internships}
              fetchInternships={fetchInternships}
              setIsInternshipMenuOpen={setIsInternshipMenuOpen}
              isLoading={isLoading} // Pass loading state
              error={error} // Pass error state
            />
          )}
          {selectedView === "fetch-details" && <StudentOnboard />}
          {selectedView === "performance" && <Performance />}
          {selectedView === "placement" && (
            <Card className="card-hover border-primary-100/50 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Placement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-primary-600">
                  Placeholder for Placement content
                </p>
              </CardContent>
            </Card>
          )}
          {selectedView === "role" && (
            <Card className="card-hover border-primary-100/50 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Role
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-primary-600">Placeholder for Role content</p>
              </CardContent>
            </Card>
          )}
          {selectedView === "placement-details" && <PlacementDetails />}
          {selectedView === "final-record" && <FinalRecord />}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;