import React, { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MoreVertical, Trash2, Eye, Book, Edit } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationRowsPerPage,
  PaginationPageLabel,
} from "@/components/ui/pagination";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "react-router-dom";
import SearchBar from "@/components/SearchBar";
import axios from "axios";
import { finialRecordValidationSchema } from "./FinialRecordValidation";

const API_BASE_URL = "http://localhost:5000/api";

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold text-red-600">Something went wrong.</h2>
          <p className="text-gray-600 mt-2">{this.state.error?.message || "An unexpected error occurred."}</p>
          <div className="mt-4 flex gap-2 justify-center">
            <Button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
            >
              Try Again
            </Button>
            <Button
              onClick={() => window.location.reload()}
              className="bg-gray-500 hover:bg-gray-600 text-white rounded-xl"
            >
              Reload Page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const FinalRecord = () => {
  const [records, setRecords] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [companyNameOptions] = useState(["ASD Academy", "ASD Cyber Security"]);
  const [batchOptions] = useState(["1-Year Diploma", "Specialization"]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [visibleColumns, setVisibleColumns] = useState({
    courseName: true,
    internshipstartdate: true,
    internshipCompletionDate: true,
    company: true,
    skills: true,
    hrRound: true,
    techRound: true,
    remark: true,
  });
  const [placementData, setPlacementData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [isCustomCompany, setIsCustomCompany] = useState(false);
  const [userPermissions, setUserPermissions] = useState([]);
  const [loadingPermissions, setLoadingPermissions] = useState(true);

  // React Hook Form for Create/Edit Form
  const { register, watch, setValue, reset, handleSubmit, formState: { errors } } = useForm({
    resolver: finialRecordValidationSchema,
    defaultValues: {
      name: "",
      email: "",
      phoneNo: "",
      callResponse: "",
      interviewCount: 0,
      companyName: "",
      batch: "",
      remark: "",
    },
  });

  // Fetch user permissions
  useEffect(() => {
    const fetchUserPermissions = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/roles/me`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (response.data.success) {
          setUserPermissions(response.data.data.permissions.map(perm => perm.name));
        } else {
          toast.error("Failed to fetch user permissions");
        }
      } catch (error) {
        toast.error("Error fetching user permissions");
        console.error("Error fetching user permissions:", error);
      } finally {
        setLoadingPermissions(false);
      }
    };
    fetchUserPermissions();
  }, []);

  // Parse date string in DD/MM/YYYY format
  const parseDateString = (dateString) => {
    if (
      !dateString ||
      !/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(dateString)
    )
      return null;
    const [day, month, year] = dateString.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  // Define all columns with their display names and keys
  const allColumns = [
    { key: "name", label: "Name", mandatory: true },
    { key: "date", label: "Date", mandatory: true },
    { key: "time", label: "Time", mandatory: true },
    { key: "batchname", label: "Batch", mandatory: true },
    { key: "courseName", label: "Course", mandatory: false },
    { key: "alignedInternship", label: "Internship", mandatory: true },
    { key: "internshipstartdate", label: "Internship Start Date", mandatory: false },
    { key: "internshipCompletionDate", label: "Internship Completion", mandatory: false },
    { key: "company", label: "Company", mandatory: false },
    { key: "skills", label: "Skills", mandatory: false },
    { key: "hrRound", label: "HR Round", mandatory: false },
    { key: "techRound", label: "Tech Round", mandatory: false },
    { key: "email", label: "Email ID", mandatory: true },
    { key: "phoneNo", label: "Phone Number", mandatory: true },
    { key: "remark", label: "Remark", mandatory: false },
  ];

  // Compute filtered columns based on visibleColumns and mandatory columns
  const filteredColumns = useMemo(() => {
    return allColumns.filter((col) => col.mandatory || visibleColumns[col.key]);
  }, [visibleColumns]);

  // Fetch records from backend
  useEffect(() => {
    if (!userPermissions.includes("FinalRecord:View") || loadingPermissions) return;
    const fetchRecords = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/finials`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!response.data.success) throw new Error(response.data.error || "Failed to fetch records");
        const sortedRecords = response.data.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        if (sortedRecords.length > 0) {
          console.log("Sample record:", sortedRecords[0]);
        }
        setRecords(sortedRecords);
      } catch (error) {
        toast.error("Error fetching records");
        console.error("Error fetching records:", error);
      }
    };
    fetchRecords();
  }, [userPermissions, loadingPermissions]);

  // Filter records based on search query and dates
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        record.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.courseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (Array.isArray(record.skills)
          ? record.skills
              .join(", ")
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
          : false);

      const recordStartDate = parseDateString(record.internshipstartdate);
      const recordCompletionDate = parseDateString(record.internshipCompletionDate);

      let matchesDate = true;
      if (startDate && recordStartDate) {
        matchesDate = matchesDate && recordStartDate >= startDate;
      }
      if (endDate && recordCompletionDate) {
        matchesDate = matchesDate && recordCompletionDate <= endDate;
      }

      return matchesSearch && matchesDate;
    });
  }, [records, searchQuery, startDate, endDate]);

  // Pagination logic
  const totalItems = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const currentData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, totalItems);
    return filteredRecords.slice(startIndex, endIndex);
  }, [filteredRecords, currentPage, rowsPerPage, totalItems]);

  // Handle page change
  const handlePageChange = (newPage) => {
    try {
      if (newPage !== currentPage && newPage >= 1 && newPage <= totalPages) {
        setCurrentPage(newPage);
        setSelectedRows([]);
      }
    } catch (err) {
      console.error("Error in handlePageChange:", err);
      toast.error("An error occurred while changing pages");
    }
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage) => {
    try {
      if (newRowsPerPage !== rowsPerPage) {
        setRowsPerPage(newRowsPerPage);
        setCurrentPage(1);
        setSelectedRows([]);
      }
    } catch (err) {
      console.error("Error in handleRowsPerPageChange:", err);
      toast.error("An error occurred while changing rows per page");
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setStartDate(null);
    setEndDate(null);
    setCurrentPage(1);
  };

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    try {
      setShowDeleteMode((prev) => !prev);
      setSelectedRows([]);
    } catch (err) {
      console.error("Error in handleToggleDeleteMode:", err);
      toast.error("An error occurred while toggling delete mode");
    }
  };

  // Handle checkbox selection for bulk delete
  const handleRowSelect = (recordId) => {
    try {
      setSelectedRows((prev) =>
        prev.includes(recordId)
          ? prev.filter((id) => id !== recordId)
          : [...prev, recordId]
      );
    } catch (err) {
      console.error("Error in handleRowSelect:", err);
      toast.error("An error occurred while selecting rows");
    }
  };

  // Handle select all checkboxes for the current page
  const handleSelectAll = () => {
    try {
      const currentPageIds = currentData.map((record) => record._id);
      const allSelectedOnPage = currentPageIds.every((id) => selectedRows.includes(id));
      if (allSelectedOnPage) {
        setSelectedRows((prev) => prev.filter((id) => !currentPageIds.includes(id)));
      } else {
        setSelectedRows((prev) => [
          ...prev,
          ...currentPageIds.filter((id) => !prev.includes(id)),
        ]);
      }
    } catch (err) {
      console.error("Error in handleSelectAll:", err);
      toast.error("An error occurred while selecting all rows");
    }
  };

  // Handle bulk deletion
  const handleBulkDelete = async () => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/finials`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        data: { ids: selectedRows },
      });
      if (!response.data.success) throw new Error(response.data.error || "Failed to delete records");
      setRecords(records.filter((record) => !selectedRows.includes(record._id)));
      setSelectedRows([]);
      setShowDeleteMode(false);
      setCurrentPage(1);
      toast.success(response.data.message);
    } catch (error) {
      toast.error("Error deleting records");
      console.error("Error deleting records:", error);
    }
  };

  // Handle delete
  const handleDelete = async (recordId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/finials/${recordId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.data.success) throw new Error(response.data.error || "Failed to delete record");
      setRecords(records.filter((record) => record._id !== recordId));
      setCurrentPage(1);
      toast.success(response.data.message);
    } catch (error) {
      toast.error("Error deleting record");
      console.error("Error deleting record:", error);
    }
  };

  // Handle edit click
  const handleEditClick = (record) => {
    setIsEditing(record._id);
    setIsCreateFormOpen(true);
    setValue("name", record.name);
    setValue("email", record.email);
    setValue("phoneNo", record.phoneNo);
    setValue("callResponse", record.callResponse);
    setValue("interviewCount", record.interviewCount);
    setValue("companyName", record.companyName);
    setValue("batch", record.batchname);
    setValue("remark", record.remark);
    setPlacementData({
      batch: record.batch,
      startYear: record.startYear,
      endYear: record.endYear,
      courseName: record.courseName,
      skills: record.skills,
      resume: record.resume,
      hrRound: record.hrRound,
      techRound: record.techRound,
      alignedInternship: record.alignedInternship,
      domain: record.domain,
      hrContact: record.hrContact,
      internshipstartdate: record.internshipstartdate,
      internshipenddate: record.internshipenddate,
      internshipCompletionDate: record.internshipCompletionDate,
      performance: record.performance,
      projectsDone: record.projectsDone,
    });
    setIsCustomCompany(!companyNameOptions.includes(record.companyName));
  };

  // Handle create status click
  const handleCreateStatus = () => {
    setIsCreateFormOpen(true);
    setIsAdding(false);
    setIsEditing(null);
    reset();
    setNameSuggestions([]);
    setShowSuggestions(false);
    setPlacementData({});
    setIsCustomCompany(false);
  };

  // Handle name input change for autocomplete
  const handleNameInputChange = async (e) => {
    const value = e.target.value;
    setValue("name", value);
    setValue("email", "");
    setValue("phoneNo", "");
    if (value) {
      try {
        const response = await axios.get(`${API_BASE_URL}/placements`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!response.data.success) throw new Error("Failed to fetch placements");
        const filteredSuggestions = response.data.data
          .filter((placement) => placement.name.toLowerCase().includes(value.toLowerCase()))
          .map((placement) => placement.name);
        setNameSuggestions(filteredSuggestions);
        setShowSuggestions(true);
      } catch (error) {
        console.error("Error fetching name suggestions:", error);
        setNameSuggestions([]);
        setShowSuggestions(false);
      }
    } else {
      setNameSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Handle name selection from suggestions
  const handleNameSelect = async (selectedName) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/placements`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.data.success) throw new Error("Failed to fetch placement details");
      const selectedPlacement = response.data.data.find(
        (placement) => placement.name === selectedName
      );
      if (selectedPlacement) {
        setValue("name", selectedName);
        setValue("email", selectedPlacement.email);
        setValue("phoneNo", selectedPlacement.phoneNo);
        setPlacementData(selectedPlacement);
      }
      setShowSuggestions(false);
    } catch (error) {
      console.error("Error fetching placement details:", error);
      toast.error("Error fetching placement details");
    }
  };

  // Handle company field change
  const handleCompanyChange = (e) => {
    const value = e.target.value;
    if (value === "add_company") {
      setIsCustomCompany(true);
      setValue("companyName", "");
    } else {
      setIsCustomCompany(false);
      setValue("companyName", value);
    }
  };

  // Handle custom company input change
  const handleCustomCompanyChange = (e) => {
    setValue("companyName", e.target.value);
  };

  // Handle back to dropdown
  const handleBackToDropdown = () => {
    setIsCustomCompany(false);
    setValue("companyName", "");
  };

  // Handle create/edit form submission
  const handleFormSubmit = async (data) => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = now.getFullYear();
    const date = `${day}-${month}-${year}`;
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    const time = `${hours12}:${minutes} ${ampm}`;

    const finalData = {
      name: data.name,
      email: data.email,
      phoneNo: data.phoneNo,
      callResponse: data.callResponse,
      interviewCount: parseInt(data.interviewCount),
      companyName: data.companyName,
      batch: parseInt(placementData.batch || 2023),
      batchname: data.batch,
      company: data.companyName,
      startYear: parseInt(placementData.startYear || 2022),
      endYear: parseInt(placementData.endYear || 2023),
      courseName: placementData.courseName || "Cyber Security",
      skills: placementData.skills || ["JavaScript", "Python"],
      resume: placementData.resume || "resume.pdf",
      hrRound: placementData.hrRound || "No",
      techRound: placementData.techRound || "No",
      alignedInternship: placementData.alignedInternship || "Cyber Internship",
      domain: placementData.domain || "Security",
      hrContact: placementData.hrContact || null,
      internshipstartdate: placementData.internshipstartdate || "01/01/2023",
      internshipenddate: placementData.internshipenddate || "31/01/2023",
      internshipCompletionDate: placementData.internshipCompletionDate || "31/01/2023",
      performance: placementData.performance || "Good",
      projectsDone: parseInt(placementData.projectsDone || 0),
      date: date,
      time: time,
      remark: data.remark,
    };

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      };
      let response;
      if (isEditing) {
        response = await axios.put(`${API_BASE_URL}/finials/${isEditing}`, finalData, config);
      } else {
        response = await axios.post(`${API_BASE_URL}/finials`, finalData, config);
      }
      if (!response.data.success) {
        throw new Error(response.data.errors ? response.data.errors.map(e => e.msg).join(", ") : "Failed to save finial record");
      }
      toast.success(response.data.message || `Finial record ${isEditing ? "updated" : "created"} successfully`);
      setIsCreateFormOpen(false);
      reset();
      setPlacementData({});
      setIsCustomCompany(false);
      setIsEditing(null);
      const fetchRecords = async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/finials`, config);
          if (!response.data.success) throw new Error("Failed to fetch records");
          const sortedRecords = response.data.data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setRecords(sortedRecords);
          setCurrentPage(1);
          setSelectedRows([]);
        } catch (error) {
          console.error("Error fetching records:", error);
        }
      };
      await fetchRecords();
    } catch (err) {
      toast.error(err.message);
      console.error("Save Finial Error:", err.message);
    }
  };

  // Handle column visibility toggle
  const handleColumnToggle = (column) => {
    try {
      setVisibleColumns((prev) => ({
        ...prev,
        [column]: !prev[column],
      }));
    } catch (err) {
      console.error("Error in handleColumnToggle:", err);
      toast.error("An error occurred while toggling column visibility");
    }
  };

  // Handle select all columns
  const handleSelectAllColumns = () => {
    try {
      setVisibleColumns({
        courseName: true,
        internshipstartdate: true,
        internshipCompletionDate: true,
        company: true,
        skills: true,
        hrRound: true,
        techRound: true,
        remark: true,
      });
    } catch (err) {
      console.error("Error in handleSelectAllColumns:", err);
      toast.error("An error occurred while selecting all columns");
    }
  };

  // Render no permission message if user has no permissions
  if (!loadingPermissions && userPermissions.length === 0) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-bold text-red-600">Access Denied</h2>
        <p className="text-gray-600 mt-2">You do not have any permissions to access the Final Record page.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <main className="flex-1 p-4 bg-transparent overflow-auto relative">
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            className: "bg-white text-gray-800 border border-gray-200 rounded-lg shadow-md",
          }}
        />
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="space-y-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/dashboard" className="flex items-center gap-2">
                        <Book className="h-4 w-4 text-primary-600" />
                        Dashboard
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {isCreateFormOpen || isAdding ? (
                      <BreadcrumbLink
                        href="#"
                        onClick={() => {
                          setIsCreateFormOpen(false);
                          setIsAdding(false);
                          setIsEditing(null);
                          reset();
                        }}
                        className="cursor-pointer"
                      >
                        Final Record
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>
                        Final Record
                      </BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {(isCreateFormOpen || isAdding) && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>
                          {isEditing ? "Edit Status" : isCreateFormOpen ? "Create Status" : "Create Onboard"}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Final Record
                </h2>
                {userPermissions.includes("FinalRecord:View") && (
                  <div className="flex gap-2">
                    {userPermissions.includes("FinalRecord:Create") && (
                      <Button
                        onClick={handleCreateStatus}
                        className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      >
                        Create Status
                      </Button>
                    )}
                    {userPermissions.includes("FinalRecord:View") && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-4 bg-white border border-gray-200 rounded-lg shadow-lg">
                          <div className="grid gap-2">
                            <h4 className="font-medium text-primary-900">Toggle Columns</h4>
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id="selectAll"
                                checked={Object.values(visibleColumns).every((value) => value)}
                                onCheckedChange={handleSelectAllColumns}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                              <Label htmlFor="selectAll" className="text-sm text-primary-700">
                                Select All
                              </Label>
                            </div>
                            <hr className="my-2 border-gray-200" />
                            {allColumns
                              .filter((col) => !col.mandatory)
                              .map((col) => (
                                <div key={col.key} className="flex items-center gap-2">
                                  <Checkbox
                                    id={col.key}
                                    checked={visibleColumns[col.key]}
                                    onCheckedChange={() => handleColumnToggle(col.key)}
                                    className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                  />
                                  <Label htmlFor={col.key} className="text-sm text-primary-700">
                                    {col.label}
                                  </Label>
                                </div>
                              ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                    {userPermissions.includes("FinalRecord:Delete") && (
                      <Button
                        onClick={handleToggleDeleteMode}
                        className={`bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                          showDeleteMode ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground" : ""
                        }`}
                      >
                        {showDeleteMode ? "Cancel Delete" : "Delete"}
                      </Button>
                    )}
                    {showDeleteMode && userPermissions.includes("FinalRecord:Delete") && (
                      <Button
                        onClick={handleBulkDelete}
                        className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                        disabled={selectedRows.length === 0}
                      >
                        <Trash2 className="h-4 w-4" />
                        Confirm Delete
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isCreateFormOpen && (userPermissions.includes("FinalRecord:Create") || (isEditing && userPermissions.includes("FinalRecord:Update"))) && (
              <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
                <h2 className="text-xl font-bold text-primary-900 mb-4">
                  {isEditing ? "Edit Placement Status" : "Create Placement Status"}
                </h2>
                <form onSubmit={handleSubmit(handleFormSubmit)} className="grid gap-4">
                  <div className="grid gap-2 relative">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      {...register("name")}
                      onChange={handleNameInputChange}
                      className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                      placeholder="Type to search names..."
                      autoComplete="off"
                    />
                    {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                    {showSuggestions && nameSuggestions.length > 0 && (
                      <ul className="absolute z-10 bg-white border border-gray-300 rounded-md mt-1 w-full max-h-40 overflow-y-auto shadow-md">
                        {nameSuggestions.map((name) => (
                          <li
                            key={name}
                            onClick={() => handleNameSelect(name)}
                            className="p-2 hover:bg-gray-100 cursor-pointer"
                          >
                            {name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email (Auto-filled)</Label>
                    <Input
                      id="email"
                      {...register("email")}
                      readOnly
                      className="border border-gray-300 rounded-md p-2 bg-gray-100"
                    />
                    {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phoneNo">Phone Number (Auto-filled)</Label>
                    <Input
                      id="phoneNo"
                      {...register("phoneNo")}
                      readOnly
                      className="border border-gray-300 rounded-md p-2 bg-gray-100"
                    />
                    {errors.phoneNo && <p className="text-red-500 text-sm">{errors.phoneNo.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="callResponse">Status 1: Call Response</Label>
                    <select
                      id="callResponse"
                      {...register("callResponse")}
                      className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Response</option>
                      <option value="Positive">Positive</option>
                      <option value="Negative">Negative</option>
                      <option value="Not Picked">Not Picked</option>
                      <option value="Not Interested">Not Interested</option>
                    </select>
                    {errors.callResponse && <p className="text-red-500 text-sm">{errors.callResponse.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="interviewCount">Status 2: Interview Count</Label>
                    <Input
                      id="interviewCount"
                      type="number"
                      min="0"
                      {...register("interviewCount")}
                      className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.interviewCount && <p className="text-red-500 text-sm">{errors.interviewCount.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="companyName">Status 3: Company Name</Label>
                    <div className="flex gap-2 items-start">
                      {isCustomCompany ? (
                        <>
                          <Input
                            id="companyName"
                            {...register("companyName")}
                            onChange={handleCustomCompanyChange}
                            className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter company name"
                            autoFocus
                          />
                          <Button
                            type="button"
                            onClick={handleBackToDropdown}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl"
                          >
                            Back to Dropdown
                          </Button>
                        </>
                      ) : (
                        <select
                          id="companyName"
                          {...register("companyName")}
                          onChange={handleCompanyChange}
                          className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Company</option>
                          {companyNameOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                          <option value="add_company">Add Company</option>
                        </select>
                      )}
                    </div>
                    {errors.companyName && <p className="text-red-500 text-sm">{errors.companyName.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="batch">Batch</Label>
                    <select
                      id="batch"
                      {...register("batch")}
                      className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Batch</option>
                      {batchOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.batch && <p className="text-red-500 text-sm">{errors.batch.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="remark">Remark</Label>
                    <textarea
                      id="remark"
                      {...register("remark")}
                      className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                      placeholder="Enter any remarks..."
                    />
                    {errors.remark && <p className="text-red-500 text-sm">{errors.remark.message}</p>}
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      type="button"
                      onClick={() => {
                        setIsCreateFormOpen(false);
                        setIsEditing(null);
                        reset();
                        setIsCustomCompany(false);
                      }}
                      className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
                    >
                      {isEditing ? "Update" : "Submit"}
                    </Button>
                  </div>
                </form>
              </div>
            )}
            {isAdding && userPermissions.includes("FinalRecord:Create") && (
              <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
                <h2 className="text-xl font-bold text-primary-900 mb-4">
                  Create Final Record
                </h2>
                <p className="text-center text-primary-600 font-medium bg-white/90 p-4 rounded-lg animate-in slide-in-from-top backdrop-blur-sm">
                  Final record creation form coming soon!
                </p>
                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsAdding(false)}
                    className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            {!isCreateFormOpen && !isAdding && userPermissions.includes("FinalRecord:View") && (
              <>
                <div className="flex justify-start mb-4 w-[800px]">
                  <SearchBar
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    placeholder="Search by name, course, or skills..."
                    startDate={startDate}
                    setStartDate={setStartDate}
                    endDate={endDate}
                    setEndDate={setEndDate}
                    onReset={handleResetFilters}
                  />
                </div>
                <div className="overflow-x-auto">
                  <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md content-table-auto w-full">
                    <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                      <TableRow className="border-b border-primary-200/50">
                        {showDeleteMode && userPermissions.includes("FinalRecord:Delete") && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left w-[50px]">
                            <Checkbox
                              checked={currentData.every((record) => selectedRows.includes(record._id))}
                              onCheckedChange={handleSelectAll}
                              className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                            />
                          </TableHead>
                        )}
                        {filteredColumns.map((col) => (
                          <TableHead
                            key={col.key}
                            className="p-4 text-base font-bold text-primary-900 text-left min-w-[80px]"
                          >
                            {col.label}
                          </TableHead>
                        ))}
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-left w-[80px]">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRecords.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={
                              showDeleteMode && userPermissions.includes("FinalRecord:Delete")
                                ? filteredColumns.length + 2
                                : filteredColumns.length + 1
                            }
                            className="p-4 text-left text-primary-600 font-medium"
                          >
                            No data available
                          </TableCell>
                        </TableRow>
                      ) : (
                        currentData.map((record) => (
                          <TableRow key={record._id}>
                            {showDeleteMode && userPermissions.includes("FinalRecord:Delete") && (
                              <TableCell className="p-4 text-left">
                                <Checkbox
                                  checked={selectedRows.includes(record._id)}
                                  onCheckedChange={() => handleRowSelect(record._id)}
                                  className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                />
                              </TableCell>
                            )}
                            {filteredColumns.map((col) => (
                              <TableCell key={col.key} className="p-4 text-left">
                                {col.key === "skills"
                                  ? record[col.key]?.join(", ") || ""
                                  : record[col.key] || ""}
                              </TableCell>
                            ))}
                            <TableCell className="p-4 text-left">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    className="hover:bg-primary-50/50 rounded-full p-2"
                                  >
                                    <MoreVertical className="h-4 w-4 text-primary-600" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  {userPermissions.includes("FinalRecord:Update") && (
                                    <DropdownMenuItem onClick={() => handleEditClick(record)}>
                                      <Edit className="h-4 w-4 mr-2" />
                                      Edit
                                    </DropdownMenuItem>
                                  )}
                                  {userPermissions.includes("FinalRecord:Delete") && (
                                    <DropdownMenuItem onClick={() => handleDelete(record._id)}>
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      Delete
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                {filteredRecords.length > 0 && (
                  <Pagination className="mt-6">
                    <PaginationRowsPerPage
                      value={rowsPerPage}
                      onChange={handleRowsPerPageChange}
                    />
                    <PaginationPageLabel
                      currentPage={currentPage}
                      totalPages={totalPages}
                    />
                    <PaginationContent>
                      <PaginationFirst
                        onClick={() => handlePageChange(1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                      <PaginationPrevious
                        onClick={() => handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                      <PaginationNext
                        onClick={() => handlePageChange(currentPage + 1)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                      <PaginationLast
                        onClick={() => handlePageChange(totalPages)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationContent>
                  </Pagination>
                )}
              </>
            )}
            {!isCreateFormOpen && !isAdding && !userPermissions.includes("FinalRecord:View") && !loadingPermissions && (
              <div className="p-6 text-center">
                <h2 className="text-xl font-bold text-red-600">Access Denied</h2>
                <p className="text-gray-600 mt-2">You do not have permission to view the Final Record page.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </ErrorBoundary>
  );
};

export default FinalRecord;