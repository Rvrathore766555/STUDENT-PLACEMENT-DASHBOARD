import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Menu,
  User,
  LogOut,
  ChevronDown,
  Calendar,
  Users,
  Briefcase,
  Award,
  Bell,
  Edit,
  Trash2,
  MoreVertical,
  Book,
  Upload,
  Pencil,
  ArrowUpDown,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination"; // Import ShadCN pagination components
import StudentOnboard from "./StudentOnboard";
import InternshipForm from "./InternshipForm";
import Performance from "./Performance";
import PlacementDetails from "./PlacementDetails";
import FinalRecord from "./FinalRecord";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { PlusCircle } from "lucide-react";

function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedView, setSelectedView] = useState(null);
  const [isInternshipMenuOpen, setIsInternshipMenuOpen] = useState(false);
  const [isPlacementMenuOpen, setIsPlacementMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [internshipToDelete, setInternshipToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [toastState, setToastState] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [isAddingDetails, setIsAddingDetails] = useState(false);
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1); // Add state for current page
  const [itemsPerPage] = useState(10); // Set items per page (can be adjusted)
  const navigate = useNavigate();

  const API_BASE_URL = "http://localhost:5000/api/internships";

  const fetchInternships = async () => {
    setIsLoading(true);
    setError(null);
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
      console.log("Fetched:", data);
      setInternships(data);
    } catch (err) {
      setError(err.message);
      setInternships([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedView === "student-details") {
      fetchInternships();
    }
  }, [selectedView]);

  const showToast = (message, type = "success") => {
    setToastState({ show: true, message, type });
    setTimeout(() => {
      setToastState({ show: false, message: "", type: "success" });
    }, 3000);
  };

  const handleRowSelect = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedRows.length === internships.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(internships.map((item) => item._id));
    }
  };

  const handleStudentDetailsClick = () => {
    setSelectedView("student-details");
    setIsEditing(false);
    setIsAddingDetails(false);
    setCurrentPage(1); // Reset to first page when viewing student details
  };

  const handleStudentOnboardClick = () => {
    setSelectedView("fetch-details");
    setIsEditing(false);
    setIsAddingDetails(false);
  };

  const handlePerformanceClick = () => {
    setSelectedView("performance");
    setIsEditing(false);
    setIsAddingDetails(false);
  };

  const handlePlacementDetailsClick = () => {
    setSelectedView("placement-details");
    setIsEditing(false);
    setIsAddingDetails(false);
  };

  const handleFinalRecordClick = () => {
    setSelectedView("final-record");
    setIsEditing(false);
    setIsAddingDetails(false);
  };

  const handleAddDetails = () => {
    setIsAddingDetails(true);
  };

  const handleFormSubmitSuccess = () => {
    setIsAddingDetails(false);
    fetchInternships();
    showToast("Internship added successfully", "success");
    setCurrentPage(1); // Reset to first page after adding new data
  };

  const handleEditClick = (internship) => {
    setSelectedInternship(internship);
    setEditFormData({
      name: internship.name || "",
      batch: internship.batch || "",
      courseName: internship.courseName || "",
      alignedInternship: internship.alignedInternship || "",
      companyName: internship.companyName || "",
      skills: Array.isArray(internship.skills)
        ? internship.skills.join(", ")
        : "",
      hrRound: internship.hrRound || "",
      techRound: internship.tcpRound || "",
      resume: internship.resume || "",
      hrContact: internship.hrContact || "",
      email: internship.email || "",
      phoneNo: internship.phoneNo || "",
      startYear: internship.startYear || "",
      endYear: internship.endYear || "",
      domain: internship.domain || "",
    });
    setIsEditing(true);
    setIsAddingDetails(false);
  };

  const handleDeleteClick = (internshipId) => {
    setInternshipToDelete(internshipId);
    setIsDeleteModalOpen(true);
  };

  const handleBulkDeleteClick = () => {
    if (selectedRows.length > 0) {
      setIsBulkDeleteModalOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/${internshipToDelete}`,
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      if (response.status !== 200) {
        throw new Error(
          `Failed to delete internship: ${response.status} - ${
            response.data.message || response.statusText
          }`
        );
      }
      await fetchInternships();
      setIsDeleteModalOpen(false);
      setInternshipToDelete(null);
      setSelectedRows([]); // Clear selected rows after deletion
      showToast("Internship deleted successfully", "success");
      setCurrentPage(1); // Reset to first page after deletion
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete internship";
      setError(errorMessage);
      showToast(errorMessage, "error");
    }
  };

  const handleConfirmBulkDelete = async () => {
    try {
      await Promise.all(
        selectedRows.map(async (id) => {
          const response = await axios.delete(`${API_BASE_URL}/${id}`, {
            headers: { "Content-Type": "application/json" },
          });
          if (response.status !== 200) {
            throw new Error(
              `Failed to delete internship with ID ${id}: ${
                response.status
              } - ${response.data.message || response.statusText}`
            );
          }
        })
      );
      await fetchInternships();
      setSelectedRows([]);
      setIsBulkDeleteModalOpen(false);
      showToast("Selected internships deleted successfully", "success");
      setCurrentPage(1); // Reset to first page after bulk deletion
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete selected internships";
      setError(errorMessage);
      showToast(errorMessage, "error");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async () => {
    try {
      const updatedData = {
        name: editFormData.name || selectedInternship.name,
        email: editFormData.email || selectedInternship.email,
        phoneNo: editFormData.phoneNo || selectedInternship.phoneNo,
        batch: parseInt(editFormData.batch, 10) || selectedInternship.batch,
        startYear:
          parseInt(editFormData.startYear, 10) || selectedInternship.startYear,
        endYear:
          parseInt(editFormData.endYear, 10) || selectedInternship.endYear,
        courseName: editFormData.courseName || selectedInternship.courseName,
        skills: editFormData.skills
          ? editFormData.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter((skill) => skill.length > 0)
          : selectedInternship.skills,
        resume: editFormData.resume || selectedInternship.resume,
        hrRound: editFormData.hrRound || selectedInternship.hrRound,
        techRound: editFormData.techRound || selectedInternship.techRound,
        alignedInternship:
          editFormData.alignedInternship ||
          selectedInternship.alignedInternship,
        companyName: editFormData.companyName || selectedInternship.companyName,
        domain: editFormData.domain || selectedInternship.domain,
        hrContact: editFormData.hrContact || selectedInternship.hrContact,
      };

      const internshipId = selectedInternship?._id?.trim();
      if (!internshipId) {
        throw new Error("Invalid internship ID");
      }

      const response = await axios.put(
        `${API_BASE_URL}/${internshipId}`,
        updatedData,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.status !== 200) {
        throw new Error(
          `Failed to update internship: ${response.status} - ${
            response.data.message || response.statusText
          }`
        );
      }

      await fetchInternships();
      setIsEditing(false);
      setSelectedInternship(null);
      setEditFormData({});
      showToast("Internship updated successfully", "success");
      setCurrentPage(1); // Reset to first page after editing
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Error updating internship";
      setError(errorMessage);
      showToast(errorMessage, "error");
    }
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setSelectedInternship(null);
    setEditFormData({});
  };

  const handleAddCancel = () => {
    setIsAddingDetails(false);
  };

  const handleRemarkSort = () => {
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const sortedInternships = [...internships].sort((a, b) => {
    return sortDirection === "asc" ? 1 : -1;
  });

  // Pagination logic
  const totalItems = sortedInternships.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedInternships = sortedInternships.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll to the top of the table for better UX
    window.scrollTo({ top: 0, behavior: "smooth" });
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
              <DropdownMenuItem
                className="flex items-center gap-2"
                onClick={() => navigate("/login")}
              >
                <User className="h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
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
                      onClick={() => {
                        setSelectedView(null);
                        setIsEditing(false);
                        setIsAddingDetails(false);
                      }}
                    >
                      <Award className="h-5 w-5 text-accent-400" />
                      Dashboard
                    </Button>
                  </li>
                  <li>
                    <div>
                      <Button
                        variant="ghost"
                        className="w-full justify-between rounded-lg px-3 py-2 text-white font-semibold hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md"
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
                              <Book className="h-4 w-4 text-accent-400 mr-2" />
                              <span>Student Details</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
                              onClick={handleStudentOnboardClick}
                            >
                              <Upload className="h-4 w-4 text-accent-400 mr-2" />
                              <span>Student Onboard</span>
                            </Button>
                          </li>
                          <li>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
                              onClick={handlePerformanceClick}
                            >
                              <Pencil className="h-4 w-4 text-accent-400 mr-2" />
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
                              className="w-full justify-start text-white font-medium hover:bg-primary-700/50 hover:text-white transition-all duration-300 ease-in-out-quart transform hover:scale-105 hover:shadow-md text-sm py-1.5"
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
                      onClick={() => {
                        setSelectedView(null);
                        setIsEditing(false);
                        setIsAddingDetails(false);
                      }}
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
          {toastState.show && (
            <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-white/90 rounded-xl shadow-2xl border border-primary-100/50 p-4 backdrop-blur-md animate-in slide-in-from-top">
              <p
                className={`text-center font-medium ${
                  toastState.type === "success"
                    ? "text-green-600"
                    : "text-destructive"
                }`}
              >
                {toastState.message}
              </p>
            </div>
          )}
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
            <Card className="card-hover border-primary-100/50 backdrop-blur-md">
              <CardHeader>
                <div className="space-y-4">
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem>
                        <BreadcrumbLink
                          onClick={() => {
                            setSelectedView(null);
                            setIsEditing(false);
                            setIsAddingDetails(false);
                          }}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Award className="h-4 w-4 text-primary-600" />
                          Dashboard
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink
                          onClick={() => setIsInternshipMenuOpen(true)}
                          className="cursor-pointer"
                        >
                          Internship
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        {isEditing || isAddingDetails ? (
                          <BreadcrumbLink
                            onClick={() => {
                              setIsEditing(false);
                              setIsAddingDetails(false);
                            }}
                            className="cursor-pointer"
                          >
                            Student Internship Details
                          </BreadcrumbLink>
                        ) : (
                          <BreadcrumbPage>
                            Student Internship Details
                          </BreadcrumbPage>
                        )}
                      </BreadcrumbItem>
                      {(isEditing || isAddingDetails) && (
                        <>
                          <BreadcrumbSeparator />
                          <BreadcrumbItem>
                            <BreadcrumbPage>
                              {isEditing ? "Edit Internship" : "Internship Form"}
                            </BreadcrumbPage>
                          </BreadcrumbItem>
                        </>
                      )}
                    </BreadcrumbList>
                  </Breadcrumb>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                      Student Internship Details
                    </CardTitle>
                    {!isEditing && !isAddingDetails && (
                      <div className="flex gap-2">
                        <Button
                          className="btn-primary flex items-center gap-2"
                          onClick={handleAddDetails}
                        >
                          Add Details
                        </Button>
                        <Button
                          className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
                          onClick={handleBulkDeleteClick}
                          disabled={selectedRows.length === 0}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
                    <h2 className="text-xl font-bold text-primary-900 mb-4">
                      Edit Internship Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="name"
                          className="text-right font-medium text-primary-700"
                        >
                          Name
                        </Label>
                        <Input
                          id="name"
                          name="name"
                          value={editFormData.name}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="batch"
                          className="text-right font-medium text-primary-700"
                        >
                          Batch
                        </Label>
                        <Input
                          id="batch"
                          name="batch"
                          value={editFormData.batch}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="courseName"
                          className="text-right font-medium text-primary-700"
                        >
                          Course
                        </Label>
                        <Input
                          id="courseName"
                          name="courseName"
                          value={editFormData.courseName}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="alignedInternship"
                          className="text-right font-medium text-primary-700"
                        >
                          Internship
                        </Label>
                        <Input
                          id="alignedInternship"
                          name="alignedInternship"
                          value={editFormData.alignedInternship}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="companyName"
                          className="text-right font-medium text-primary-700"
                        >
                          Company
                        </Label>
                        <Input
                          id="companyName"
                          name="companyName"
                          value={editFormData.companyName}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="skills"
                          className="text-right font-medium text-primary-700"
                        >
                          Skills
                        </Label>
                        <Input
                          id="skills"
                          name="skills"
                          value={editFormData.skills}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                          placeholder="Enter skills separated by commas"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="hrRound"
                          className="text-right font-medium text-primary-700"
                        >
                          HR Round
                        </Label>
                        <Input
                          id="hrRound"
                          name="hrRound"
                          value={editFormData.hrRound}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="techRound"
                          className="text-right font-medium text-primary-700"
                        >
                          Tech Round
                        </Label>
                        <Input
                          id="techRound"
                          name="techRound"
                          value={editFormData.techRound}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="resume"
                          className="text-right font-medium text-primary-700"
                        >
                          Resume URL
                        </Label>
                        <Input
                          id="resume"
                          name="resume"
                          value={editFormData.resume}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="hrContact"
                          className="text-right font-medium text-primary-700"
                        >
                          HR Contact
                        </Label>
                        <Input
                          id="hrContact"
                          name="hrContact"
                          value={editFormData.hrContact}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="email"
                          className="text-right font-medium text-primary-700"
                        >
                          Email ID
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          value={editFormData.email}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="phoneNo"
                          className="text-right font-medium text-primary-700"
                        >
                          Phone Number
                        </Label>
                        <Input
                          id="phoneNo"
                          name="phoneNo"
                          value={editFormData.phoneNo}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="startYear"
                          className="text-right font-medium text-primary-700"
                        >
                          Start Year
                        </Label>
                        <Input
                          id="startYear"
                          name="startYear"
                          value={editFormData.startYear}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="endYear"
                          className="text-right font-medium text-primary-700"
                        >
                          End Year
                        </Label>
                        <Input
                          id="endYear"
                          name="endYear"
                          value={editFormData.endYear}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label
                          htmlFor="domain"
                          className="text-right font-medium text-primary-700"
                        >
                          Domain
                        </Label>
                        <Input
                          id="domain"
                          name="domain"
                          value={editFormData.domain}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                      <Button
                        variant="outline"
                        onClick={handleEditCancel}
                        className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleEditSubmit}
                        className="btn-primary"
                      >
                        Save Changes
                      </Button>
                    </div>
                  </div>
                ) : isAddingDetails ? (
                  <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
                    <h2 className="text-xl font-bold text-primary-900 mb-4">
                      Add Internship Details
                    </h2>
                    <InternshipForm onSubmitSuccess={handleFormSubmitSuccess} />
                    <div className="flex justify-end gap-2 mt-6">
                      <Button
                        variant="outline"
                        onClick={handleAddCancel}
                        className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {isLoading && (
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
                      </div>
                    )}
                    {error && (
                      <p className="text-center text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 animate-in slide-in-from-top backdrop-blur-sm">
                        {error}
                      </p>
                    )}
                    {!isLoading && !error && internships.length === 0 && (
                      <p className="text-center text-primary-600 font-medium bg-white/90 p-4 rounded-lg animate-in slide-in-from-top backdrop-blur-sm">
                        No data available
                      </p>
                    )}
                    {!isLoading && !error && internships.length > 0 && (
                      <>
                        <div className="overflow-x-auto">
                          <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md">
                            <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                              <TableRow className="border-b border-primary-200/50">
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  <Checkbox
                                    checked={
                                      selectedRows.length === internships.length
                                    }
                                    onCheckedChange={handleSelectAll}
                                    className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                  />
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Name
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Batch
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Course
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Internship
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Company
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Skills
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  HR Round
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Tech Round
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Resume
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  HR Contact
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Email ID
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Phone Number
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Remark
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="ml-2 p-0 hover:bg-transparent"
                                    onClick={handleRemarkSort}
                                  >
                                    <ArrowUpDown
                                      className={`h-4 w-4 text-primary-600 transition-transform duration-300 ${
                                        sortDirection === "asc" ? "" : "rotate-180"
                                      }`}
                                    />
                                  </Button>
                                </TableHead>
                                <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                                  Actions
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {paginatedInternships.map((item, index) => (
                                <TableRow
                                  key={item._id || item.name}
                                  className={`border-b border-primary-200/50 hover:bg-primary-50/50 transition-all duration-300 ease-in-out-quart ${
                                    index % 2 === 0
                                      ? "bg-white/90"
                                      : "bg-primary-25/90"
                                  } backdrop-blur-sm transform hover:scale-[1.01] hover:shadow-md`}
                                >
                                  <TableCell className="p-4">
                                    <Checkbox
                                      checked={selectedRows.includes(item._id)}
                                      onCheckedChange={() =>
                                        handleRowSelect(item._id)
                                      }
                                      className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                    />
                                  </TableCell>
                                  <TableCell className="p-4 font-medium text-primary-900">
                                    {item.name}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.batch}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.courseName}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.alignedInternship}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.companyName}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {Array.isArray(item.skills)
                                      ? item.skills.join(", ")
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.hrRound === "Yes" ? "Yes" : "No"}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.techRound === "Yes" ? "Yes" : "No"}
                                  </TableCell>
                                  <TableCell className="p-4">
                                    {item.resume ? (
                                      <a
                                        href={`http://localhost:5000/${item.resume}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary-600 hover:text-primary-800 hover:underline transition-all duration-300 ease-in-out-quart"
                                      >
                                        View
                                      </a>
                                    ) : (
                                      "N/A"
                                    )}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.hrContact || "N/A"}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.email || "N/A"}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.phoneNo || "N/A"}
                                  </TableCell>
                                  <TableCell className="p-4 text-primary-800">
                                    {item.remark || "N/A"}
                                  </TableCell>
                                  <TableCell className="p-4">
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          className="hover:bg-primary-50/50 focus:bg-primary-50/50 rounded-full p-2 backdrop-blur-sm transform hover:scale-110 transition-all duration-300 ease-in-out-quart"
                                        >
                                          <MoreVertical
                                            className="h-4 w-4 text-primary-600"
                                            strokeWidth={2}
                                          />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent className="bg-white/90 border border-primary-100/50 rounded-xl shadow-xl p-2 backdrop-blur-md animate-in slide-in-from-top">
                                        <DropdownMenuItem
                                          className="flex items-center gap-2 p-2 hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                          onClick={() => handleEditClick(item)}
                                        >
                                          <Edit className="h-4 w-4 text-primary-600" />
                                          Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          className="flex items-center gap-2 p-2 hover:bg-destructive/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                          onClick={() =>
                                            handleDeleteClick(item._id)
                                          }
                                        >
                                          <Trash2 className="h-4 w-4 text-destructive" />
                                          Delete
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        {/* Add Pagination Component */}
                        {totalItems > itemsPerPage && (
                          <Pagination className="mt-6">
                            <PaginationContent>
                              <PaginationItem>
                                <PaginationPrevious
                                  onClick={() =>
                                    handlePageChange(Math.max(1, currentPage - 1))
                                  }
                                  className={
                                    currentPage === 1
                                      ? "pointer-events-none opacity-50"
                                      : "cursor-pointer"
                                  }
                                />
                              </PaginationItem>
                              {[...Array(totalPages)].map((_, index) => {
                                const page = index + 1;
                                if (
                                  page === 1 ||
                                  page === totalPages ||
                                  (page >= currentPage - 1 && page <= currentPage + 1)
                                ) {
                                  return (
                                    <PaginationItem key={page}>
                                      <PaginationLink
                                        onClick={() => handlePageChange(page)}
                                        isActive={currentPage === page}
                                        className="cursor-pointer"
                                      >
                                        {page}
                                      </PaginationLink>
                                    </PaginationItem>
                                  );
                                }
                                if (
                                  (page === currentPage - 2 && currentPage > 3) ||
                                  (page === currentPage + 2 && currentPage < totalPages - 2)
                                ) {
                                  return (
                                    <PaginationItem key={page}>
                                      <PaginationEllipsis />
                                    </PaginationItem>
                                  );
                                }
                                return null;
                              })}
                              <PaginationItem>
                                <PaginationNext
                                  onClick={() =>
                                    handlePageChange(
                                      Math.min(totalPages, currentPage + 1)
                                    )
                                  }
                                  className={
                                    currentPage === totalPages
                                      ? "pointer-events-none opacity-50"
                                      : "cursor-pointer"
                                  }
                                />
                              </PaginationItem>
                            </PaginationContent>
                          </Pagination>
                        )}
                      </>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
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
          <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
            <DialogContent className="sm:max-w-[425px] bg-white/90 rounded-xl shadow-2xl backdrop-blur-md border border-primary-100/50 animate-in slide-in-from-bottom">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-primary-900">
                  Confirm Delete
                </DialogTitle>
                <DialogDescription className="text-primary-600">
                  This action cannot be undone. This will permanently delete the
                  internship record.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setInternshipToDelete(null);
                  }}
                  className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmDelete}
                  className="btn-destructive"
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            open={isBulkDeleteModalOpen}
            onOpenChange={setIsBulkDeleteModalOpen}
          >
            <DialogContent className="sm:max-w-[425px] bg-white/90 rounded-xl shadow-2xl backdrop-blur-md border border-primary-100/50 animate-in slide-in-from-bottom">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-primary-900">
                  Confirm Bulk Delete
                </DialogTitle>
                <DialogDescription className="text-primary-600">
                  This action cannot be undone. This will permanently delete the
                  selected internship records.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsBulkDeleteModalOpen(false);
                    setSelectedRows([]);
                  }}
                  className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmBulkDelete}
                  className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;