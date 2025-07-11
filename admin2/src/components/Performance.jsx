import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MoreVertical, Trash2, ArrowUp, ArrowDown, Pencil, Award, Eye, Download } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import NoDataGif from "@/assets/No data.gif";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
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
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationRowsPerPage,
  PaginationPageLabel,
} from "@/components/ui/pagination";
import SearchBar from "@/components/SearchBar";
import * as XLSX from "xlsx";

// Form validation schema for both create and edit forms
const formSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters long" })
    .max(30, { message: "Name cannot exceed 30 characters" })
    .regex(/^[A-Za-z\s]+$/, { message: "Name can only contain letters and spaces" })
    .trim(),
  performance: z.enum(["Average", "Good", "Excellent"], { message: "Performance rating is required" }),
  projectsDone: z
    .number()
    .min(0, { message: "Projects done must be at least 0" })
    .max(50, { message: "Projects done cannot exceed 50" }),
});

function Performance() {
  const [students, setStudents] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteStudentId, setDeleteStudentId] = useState(null);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [view, setView] = useState("table"); // "table" or "form"
  const [formMode, setFormMode] = useState("create"); // "create" or "edit"
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1); // Pagination state
  const [rowsPerPage, setRowsPerPage] = useState(10); // Number of rows per page
  const [searchQuery, setSearchQuery] = useState(""); // State for search query
  const [startDate, setStartDate] = useState(null); // State for start date
  const [endDate, setEndDate] = useState(null); // State for end date
  const [userPermissions, setUserPermissions] = useState([]); // State for user permissions
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true); // State for permission loading
  const [permissionError, setPermissionError] = useState(null); // State for permission errors
  const [hasViewPermission, setHasViewPermission] = useState(false); // State for view permission
  const [hasCreatePermission, setHasCreatePermission] = useState(false); // State for create permission
  const [hasUpdatePermission, setHasUpdatePermission] = useState(false); // State for update permission
  const [hasDeletePermission, setHasDeletePermission] = useState(false); // State for delete permission
  const tableRef = useRef(null);
  const navigate = useNavigate();

  // Initialize performanceForm with useForm
  const performanceForm = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      performance: "",
      projectsDone: 0,
    },
  });

  // Initialize columnVisibility with localStorage or default columns
  const [columnVisibility, setColumnVisibility] = useState(() => {
    const savedColumns = localStorage.getItem("performanceVisibleColumns");
    return savedColumns
      ? JSON.parse(savedColumns)
      : {
          phoneNo: false,
          startDate: false,
          completionDate: false,
          course: false,
          hrRound: false,
          techRound: false,
          skills: false,
          projectsDone: true,
        };
  });

  // Save columnVisibility to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("performanceVisibleColumns", JSON.stringify(columnVisibility));
  }, [columnVisibility]);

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

  // Export table data to Excel
  const handleExportToExcel = () => {
    try {
      // Prepare data for Excel
      const exportData = filteredStudents.map((item) => ({
        Name: item.name || "N/A",
        Email: item.email || "N/A",
        "Performance Rating": item.performance || "N/A",
        Internship: item.alignedInternship || "N/A",
        "Phone Number": item.phoneNo || "N/A",
        "Start Date": item.internshipstartdate || "N/A",
        "Completion Date": item.internshipCompletionDate || "N/A",
        Course: item.courseName || "N/A",
        "HR Round": item.hrRound || "N/A",
        "Tech Round": item.techRound || "N/A",
        Skills: Array.isArray(item.skills) ? item.skills.join(", ") : "N/A",
        "Projects Done": item.projectsDone !== undefined ? item.projectsDone : "N/A",
      }));

      // Create a worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Create a workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Performance");

      // Auto-size columns
      const maxWidths = Object.keys(exportData[0] || {}).map((key) => ({
        wch: Math.max(
          key.length,
          ...(exportData.map((item) => String(item[key] || "").length))
        ),
      }));
      worksheet["!cols"] = maxWidths;

      // Generate Excel file as a binary string
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

      // Create a Blob from the buffer
      const blob = new Blob([excelBuffer], { type: "application/octet-stream" });

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Student_Performance.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Excel file downloaded successfully!");
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      toast.error("Failed to download Excel file. Please try again.");
    }
  };

  // Fetch user permissions
  const fetchUserPermissions = async (retry = false) => {
    setIsLoadingPermissions(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setPermissionError("No authentication token found. Please log in again.");
        setHasViewPermission(false);
        setHasCreatePermission(false);
        setHasUpdatePermission(false);
        setHasDeletePermission(false);
        navigate("/login");
        return false;
      }
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const permissions = response.data.user?.role?.permissions || [];
      setUserPermissions(permissions);
      setHasViewPermission(permissions.includes("Performance:View"));
      setHasCreatePermission(permissions.includes("Performance:Create"));
      setHasUpdatePermission(permissions.includes("Performance:Update"));
      setHasDeletePermission(permissions.includes("Performance:Delete"));
      setPermissionError(null);
      if (!permissions.includes("Performance:View")) {
        toast.error("You do not have permission to view performance data.");
        navigate("/dashboard");
        return false;
      }
      return true;
    } catch (error) {
      console.error("Error fetching user permissions:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      if (error.response?.status === 401 && !retry) {
        return await refreshTokenAndRetry(fetchUserPermissions);
      } else if (error.response?.status === 403 || error.response?.status === 401) {
        setPermissionError(
          error.response?.status === 403
            ? "Access denied: Insufficient permissions. Contact admin."
            : "Session expired. Please log in again."
        );
        navigate("/login");
        return false;
      } else {
        setPermissionError("Failed to fetch permissions. Please try again.");
        toast.error("Failed to fetch permissions.");
        return false;
      }
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  // Refresh token and retry
  const refreshTokenAndRetry = async (originalRequest) => {
    try {
      const oldToken = localStorage.getItem("token");
      if (!oldToken) throw new Error("No token to refresh");
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/roles/refresh-token`,
        {},
        { headers: { Authorization: `Bearer ${oldToken}` }, timeout: 10000 }
      );
      const newToken = response.data.token;
      localStorage.setItem("token", newToken);
      return await originalRequest(true);
    } catch (error) {
      console.error("Token refresh failed:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      setPermissionError("Session expired. Please log in again.");
      navigate("/login");
      return false;
    }
  };

  // Fetch students
  const fetchStudents = async () => {
    if (!hasViewPermission || isLoadingPermissions || permissionError) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/performance`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      let data = response.data.data || [];
      // Filter students to only include those with both performance and projectsDone filled
      data = data.filter(
        (student) =>
          student.performance !== undefined &&
          student.performance !== null &&
          student.performance !== "" &&
          student.projectsDone !== undefined &&
          student.projectsDone !== null
      );
      data = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setStudents(data);
      setCurrentPage(1); // Reset to first page when data is fetched
    } catch (error) {
      console.error("Error fetching students:", error.message, error.stack);
      if (error.response?.status === 401) {
        const success = await refreshTokenAndRetry(fetchStudents);
        if (!success) return;
      } else if (error.response?.status === 403) {
        toast.error("Access denied: Insufficient permissions to fetch performance data.");
      } else {
        toast.error("Failed to fetch students data.");
      }
    }
  };

  // Fetch name suggestions based on input
  const fetchNameSuggestions = async (query) => {
    if (!query || !hasViewPermission) {
      setNameSuggestions([]);
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/performance?name=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5000,
      });
      const names = [...new Set(response.data.data.map((item) => item.name))].filter((name) =>
        name.toLowerCase().includes(query.toLowerCase())
      );
      setNameSuggestions(names);
    } catch (error) {
      console.error("Error fetching name suggestions:", error.message, error.stack);
      toast.error("Failed to fetch name suggestions.");
      setNameSuggestions([]);
    }
  };

  // Fetch student details based on selected name
  const fetchStudentDetails = async (selectedName) => {
    if (!hasViewPermission) {
      toast.error("You do not have permission to view performance data.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/performance?name=${encodeURIComponent(selectedName)}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5000,
      });
      const student = response.data.data.find((item) => item.name === selectedName);
      if (student) {
        setSelectedStudentId(student._id);
        performanceForm.setValue("name", student.name || "");
        performanceForm.setValue("performance", student.performance || "");
        performanceForm.setValue("projectsDone", student.projectsDone !== undefined ? student.projectsDone : 0);
      } else {
        toast.error("No matching student found.");
        setSelectedStudentId(null);
      }
    } catch (error) {
      console.error("Error fetching student details:", error.message, error.stack);
      toast.error("Failed to fetch student details.");
      setSelectedStudentId(null);
    }
  };

  // Fetch permissions on component mount
  useEffect(() => {
    fetchUserPermissions();
  }, []);

  // Fetch students when permissions are loaded and view permission is granted
  useEffect(() => {
    if (hasViewPermission && !isLoadingPermissions && view === "table") {
      fetchStudents();
    }
  }, [hasViewPermission, isLoadingPermissions, view]);

  // Handle table scroll
  const handleScroll = () => {
    if (tableRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = tableRef.current;
      setShowScrollUp(scrollTop > 50);
      setShowScrollDown(scrollTop + clientHeight < scrollHeight - 50);
    }
  };

  // Handle row selection
  const handleRowSelect = (id) => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    const currentPageStudents = filteredStudents.slice(
      (currentPage - 1) * rowsPerPage,
      currentPage * rowsPerPage
    );
    setSelectedRows(
      selectedRows.length === currentPageStudents.length
        ? []
        : currentPageStudents.map((student) => student._id)
    );
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    if (selectedRows.length === 0) {
      toast.error("Please select at least one student to delete.");
      return;
    }
    setShowBulkDeleteDialog(true);
  };

  // Confirm bulk deletion
  const confirmBulkDelete = async () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await Promise.all(
        selectedRows.map((id) =>
          axios.delete(`${import.meta.env.VITE_API_BASE_URL}/performance/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 10000,
          })
        )
      );
      await fetchStudents();
      setSelectedRows([]);
      setShowDeleteMode(false);
      setShowBulkDeleteDialog(false);
      toast.success(`Successfully deleted ${selectedRows.length} student(s)!`);
    } catch (error) {
      console.error("Error deleting bulk students:", error.message, error.stack);
      if (error.response?.status === 401) {
        const success = await refreshTokenAndRetry(confirmBulkDelete);
        if (!success) return;
      } else if (error.response?.status === 403) {
        toast.error("Access denied: Insufficient permissions to delete performance data.");
      } else {
        toast.error("Failed to delete selected students.");
      }
      setShowBulkDeleteDialog(false);
    }
  };

  // Cancel bulk deletion
  const cancelBulkDelete = () => {
    setShowBulkDeleteDialog(false);
  };

  // Handle individual delete
  const handleDelete = (studentId) => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    setDeleteStudentId(studentId);
    setShowDeleteDialog(true);
  };

  // Confirm single deletion
  const confirmDelete = async () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/performance/${deleteStudentId}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      await fetchStudents();
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
      toast.success("Student deleted successfully!");
    } catch (error) {
      console.error("Error deleting student:", error.message, error.stack);
      if (error.response?.status === 401) {
        const success = await refreshTokenAndRetry(confirmDelete);
        if (!success) return;
      } else if (error.response?.status === 403) {
        toast.error("Access denied: Insufficient permissions to delete performance data.");
      } else {
        toast.error("Failed to delete student.");
      }
      setShowDeleteDialog(false);
    }
  };

  // Cancel single deletion
  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setDeleteStudentId(null);
  };

  // Handle edit button click (from table)
  const handleEdit = (student) => {
    if (!hasUpdatePermission) {
      toast.error("You do not have permission to update performance data.");
      return;
    }
    setSelectedStudentId(student._id);
    performanceForm.reset({
      name: student.name || "",
      performance: student.performance || "",
      projectsDone: student.projectsDone !== undefined ? student.projectsDone : 0,
    });
    setNameSuggestions([]);
    setFormMode("edit");
    setView("form");
  };

  // Handle create performance button click
  const handleCreatePerformance = () => {
    if (!hasCreatePermission) {
      toast.error("You do not have permission to create performance data.");
      return;
    }
    performanceForm.reset({
      name: "",
      performance: "",
      projectsDone: 0,
    });
    setSelectedStudentId(null);
    setNameSuggestions([]);
    setFormMode("create");
    setView("form");
  };

  // Handle form submission
  const handleFormSubmit = async (values) => {
    if (formMode === "create" && !hasCreatePermission) {
      toast.error("You do not have permission to create performance data.");
      return;
    }
    if (formMode === "edit" && !hasUpdatePermission) {
      toast.error("You do not have permission to update performance data.");
      return;
    }
    try {
      let response;
      const token = localStorage.getItem("token");
      if (selectedStudentId) {
        // Update existing performance
        response = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/performance/${selectedStudentId}`,
          {
            performance: values.performance,
            projectsDone: values.projectsDone,
          },
          { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
        );
      } else {
        // Create new performance
        const student = students.find((s) => s.name === values.name);
        if (!student) {
          toast.error("Selected student not found in database.");
          return;
        }
        response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/performance`,
          {
            name: values.name,
            email: student.email,
            phoneNo: student.phoneNo,
            batch: student.batch,
            startYear: student.startYear,
            endYear: student.endYear,
            courseName: student.courseName,
            skills: student.skills,
            resume: student.resume,
            hrRound: student.hrRound,
            techRound: student.techRound,
            alignedInternship: student.alignedInternship,
            companyName: student.companyName,
            domain: student.domain,
            hrContact: student.hrContact,
            internshipstartdate: student.internshipstartdate,
            internshipenddate: student.internshipenddate,
            internshipCompletionDate: student.internshipCompletionDate,
            performance: values.performance,
            projectsDone: values.projectsDone,
          },
          { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
        );
      }
      if (response.data.success) {
        setView("table");
        setSelectedStudentId(null);
        setNameSuggestions([]);
        toast.success(
          selectedStudentId
            ? "Student performance updated successfully!"
            : "Student performance created successfully!"
        );
        await fetchStudents();
      } else {
        toast.error(response.data.error || "Failed to process student performance.");
      }
    } catch (error) {
      console.error("Error processing student performance:", error.message, error.stack);
      if (error.response?.status === 401) {
        const success = await refreshTokenAndRetry(() =>
          handleFormSubmit(values)
        );
        if (!success) return;
      } else if (error.response?.status === 403) {
        toast.error(
          `Access denied: Insufficient permissions to ${
            selectedStudentId ? "update" : "create"
          } performance data.`
        );
      } else {
        toast.error("Failed to process student performance.");
      }
    }
  };

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete performance data.");
      return;
    }
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  // Handle name input change
  const handleNameChange = (value) => {
    performanceForm.setValue("name", value);
    fetchNameSuggestions(value);
  };

  // Handle name selection
  const handleNameSelect = (name) => {
    performanceForm.setValue("name", name);
    setNameSuggestions([]);
    fetchStudentDetails(name);
  };

  // Handle column visibility toggle
  const handleColumnToggle = (column) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [column]: !prev[column],
    }));
  };

  // Handle select all columns
  const handleSelectAllColumns = () => {
    setColumnVisibility({
      phoneNo: true,
      startDate: true,
      completionDate: true,
      course: true,
      hrRound: true,
      techRound: true,
      skills: true,
      projectsDone: true,
    });
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setStartDate(null);
    setEndDate(null);
    setCurrentPage(1);
  };

  // Filter students based on search query and dates
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.courseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (Array.isArray(student.skills)
        ? student.skills
            .join(", ")
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        : false);

    const studentStartDate = parseDateString(student.internshipstartdate);
    const studentEndDate = parseDateString(student.internshipenddate);

    let matchesDate = true;
    if (startDate && studentStartDate) {
      matchesDate = matchesDate && studentStartDate >= startDate;
    }
    if (endDate && studentEndDate) {
      matchesDate = matchesDate && studentEndDate <= endDate;
    }

    return matchesSearch && matchesDate;
  });

  // Update pagination calculations to use filteredStudents
  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSelectedRows([]); // Clear selected rows when changing pages
    if (tableRef.current) {
      tableRef.current.scrollTop = 0; // Scroll to top of table
    }
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1); // Reset to first page
    setSelectedRows([]); // Clear selected rows
    if (tableRef.current) {
      tableRef.current.scrollTop = 0; // Scroll to top of table
    }
  };

  // Check if other fields should be enabled
  const isEditFieldsEnabled = !!performanceForm.watch("name");

  // Handle form cancel
  const handleCancel = () => {
    setView("table");
    setNameSuggestions([]);
    performanceForm.reset();
    setSelectedStudentId(null);
  };

  // Define optional columns
  const optionalColumns = [
    { key: "phoneNo", label: "Phone Number", minWidth: "120px" },
    { key: "startDate", label: "Start Date", minWidth: "120px" },
    { key: "completionDate", label: "Completion Date", minWidth: "120px" },
    { key: "course", label: "Course", minWidth: "120px" },
    { key: "hrRound", label: "HR Round", minWidth: "80px" },
    { key: "techRound", label: "Tech Round", minWidth: "80px" },
    { key: "skills", label: "Skills", minWidth: "100px" },
    { key: "projectsDone", label: "Projects Done", minWidth: "100px" },
  ];

  // Render loading or permission error states
  if (isLoadingPermissions) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-primary-600 font-medium">Loading permissions...</p>
      </div>
    );
  }

  if (permissionError) {
    return (
      <div className="flex justify-center items-center h-screen flex-col gap-4">
        <p className="text-red-500 font-medium">{permissionError}</p>
        <Button
          onClick={() => navigate("/login")}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
        >
          Go to Login
        </Button>
      </div>
    );
  }

  if (!hasViewPermission) {
    return (
      <div className="flex justify-center items-center h-screen flex-col gap-4">
        <p className="text-red-500 font-medium">
          Access denied: You need Performance:View permission to access this page. Contact admin.
        </p>
        <Button
          onClick={() => navigate("/login")}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
        >
          Go to Login
        </Button>
      </div>
    );
  }

  return (
    <main className="flex-1 p-2 bg-transparent overflow-auto relative">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <style>
        {`
          /* Style the range input track */
          input[type="range"] {
            -webkit-appearance: none;
            width: 100%;
            height: 6px;
            background: #e5e7eb; /* Tailwind bg-gray-200 */
            border-radius: 9999px; /* Tailwind rounded-full */
            outline: none;
            cursor: pointer;
            position: relative;
            margin: 8px 0; /* Add vertical spacing for alignment */
          }

          /* Style the thumb */
          input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 14px;
            height: 14px;
            background: #3b82f6; /* Tailwind bg-blue-500 */
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.3s ease;
            position: relative;
            top: -4px; /* Center thumb vertically on track */
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); /* Subtle shadow for depth */
          }

          input[type="range"]::-moz-range-thumb {
            width: 14px;
            height: 14px;
            background: #3b82f6; /* Tailwind bg-blue-500 */
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.3s ease;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }

          /* Style the filled track dynamically */
          input[type="range"]::-webkit-slider-runnable-track {
            height: 6px;
            border-radius: 9999px;
            background: linear-gradient(
              to right,
              #3b82f6 calc((var(--value) / 50) * 100%), /* Tailwind bg-blue-500 */
              #e5e7eb calc((var(--value) / 50) * 100%) /* Tailwind bg-gray-200 */
            );
          }

          input[type="range"]::-moz-range-track {
            height: 6px;
            border-radius: 9999px;
            background: #e5e7eb; /* Tailwind bg-gray-200 */
          }

          input[type="range"]::-moz-range-progress {
            height: 6px;
            border-radius: 9999px;
            background: #3b82f6; /* Tailwind bg-blue-500 */
          }

          /* Hover effect for thumb */
          input[type="range"]:hover::-webkit-slider-thumb {
            background: #2563eb; /* Tailwind bg-blue-600 */
          }

          input[type="range"]:hover::-moz-range-thumb {
            background: #2563eb; /* Tailwind bg-blue-600 */
          }

          /* Disabled state */
          input[type="range"]:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          /* Ensure thumb stays within track bounds */
          input[type="range"]::-webkit-slider-thumb {
            margin-top: 0;
          }
        `}
      </style>
      {view === "table" ? (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="space-y-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/dashboard" className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-primary" />
                        Dashboard
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Performance</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <div className="flex justify-between items-center">
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Student Performance
                </CardTitle>
                <div className="flex gap-2">
                  {hasCreatePermission && (
                    <Button
                      onClick={handleCreatePerformance}
                      className="bg-primary text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                    >
                      <Pencil className="h-4 w-4" />
                      Create Performance
                    </Button>
                  )}
                  <Button
                    className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                    onClick={handleExportToExcel}
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                  {hasViewPermission && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          className="bg-primary text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 bg-white/90 border-primary-200/50 rounded-lg shadow-xl p-4 backdrop-blur-md">
                        <div className="space-y-2">
                          <h4 className="text-sm font-semibold text-primary-900">Show Columns</h4>
                          <div className="flex justify-between">
                            <Button
                              variant="link"
                              className="text-primary-500 hover:text-primary-600 p-0 text-sm"
                              onClick={handleSelectAllColumns}
                            >
                              Select All
                            </Button>
                          </div>
                          <div className="border-t border-primary-200/50 my-2"></div>
                          {optionalColumns.map((column) => (
                            <div key={column.key} className="flex items-center gap-2">
                              <Checkbox
                                id={column.key}
                                checked={columnVisibility[column.key]}
                                onCheckedChange={() => handleColumnToggle(column.key)}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                              <label
                                htmlFor={column.key}
                                className="text-sm text-primary-800 cursor-pointer"
                              >
                                {column.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                  {hasDeletePermission && (
                    <Button
                      onClick={handleToggleDeleteMode}
                      className={`bg-destructive hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                        showDeleteMode ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground" : ""
                      }`}
                    >
                      {showDeleteMode ? "Cancel Delete" : "Delete"}
                    </Button>
                  )}
                  {showDeleteMode && hasDeletePermission && (
                    <Button
                      onClick={handleBulkDelete}
                      className="bg-destructive hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      disabled={selectedRows.length === 0}
                    >
                      <Trash2 className="h-4 w-4" />
                      Confirm Delete
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex justify-start mb-1 w-[800px]">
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
            {filteredStudents.length === 0 ? (
              <div className="flex justify-center items-center py-8">
                <img
                  src={NoDataGif}
                  alt="No Data Available"
                  className="max-w-[300px] w-full h-auto rounded-lg"
                />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto" ref={tableRef} onScroll={handleScroll}>
                  <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md w-full table-auto shadow-[0_2px_8px_0_rgba(0,0,0,0.05)]">
                    <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                      <TableRow className="border-b border-primary-200/50">
                        {showDeleteMode && hasDeletePermission && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[50px]">
                            <Checkbox
                              checked={selectedRows.length === paginatedStudents.length && paginatedStudents.length > 0}
                              onCheckedChange={handleSelectAll}
                              className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                            />
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                          <div className="flex items-left">
                            Name
                            {showScrollUp && <ArrowUp className="ml-2 h-4 w-4 text-primary-600" />}
                            {showScrollDown && <ArrowDown className="ml-2 h-4 w-4 text-primary-600" />}
                          </div>
                        </TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[150px]">Email</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[120px]">Performance Rating</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[120px]">Internship</TableHead>
                        {columnVisibility.phoneNo && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[120px]">Phone Number</TableHead>
                        )}
                        {columnVisibility.startDate && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[120px]">Start Date</TableHead>
                        )}
                        {columnVisibility.completionDate && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[120px]">Completion Date</TableHead>
                        )}
                        {columnVisibility.course && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[120px]">Course</TableHead>
                        )}
                        {columnVisibility.hrRound && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[80px]">HR Round</TableHead>
                        )}
                        {columnVisibility.techRound && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[80px]">Tech Round</TableHead>
                        )}
                        {columnVisibility.skills && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[100px]">Skills</TableHead>
                        )}
                        {columnVisibility.projectsDone && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left min-w-[100px]">Projects Done</TableHead>
                        )}
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-left w-[80px]">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedStudents.map((student, index) => (
                        <TableRow
                          key={student._id}
                          className={`border-b border-primary-200/50 hover:bg-primary-50/50 transition-all duration-300 ease-in-out-quart ${
                            index % 2 === 0 ? "bg-white/90" : "bg-primary-25/90"
                          } backdrop-blur-sm transform hover:scale-[1.01] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.05),0_2px_8px_0_rgba(0,0,0,0.03)]`}
                        >
                          {showDeleteMode && hasDeletePermission && (
                            <TableCell className="p-4">
                              <Checkbox
                                checked={selectedRows.includes(student._id)}
                                onCheckedChange={() => handleRowSelect(student._id)}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableCell>
                          )}
                          <TableCell className="p-4 font-medium text-primary-900 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.name || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[150px]">{student.email || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.performance || ""}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden max-w-[120px]">{student.alignedInternship || "N/A"}</TableCell>
                          {columnVisibility.phoneNo && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.phoneNo || "N/A"}</TableCell>
                          )}
                          {columnVisibility.startDate && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.internshipstartdate || "N/A"}</TableCell>
                          )}
                          {columnVisibility.completionDate && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.internshipCompletionDate || "N/A"}</TableCell>
                          )}
                          {columnVisibility.course && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.courseName || "N/A"}</TableCell>
                          )}
                          {columnVisibility.hrRound && (
                            <TableCell className="p-4 text-primary-800 text-center max-w-[80px]">{student.hrRound || "N/A"}</TableCell>
                          )}
                          {columnVisibility.techRound && (
                            <TableCell className="p-4 text-center max-w-[48px]">{student.techRound || "N/A"}</TableCell>
                          )}
                          {columnVisibility.skills && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">{student.skills?.join(", ") || "N/A"}</TableCell>
                          )}
                          {columnVisibility.projectsDone && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">{student.projectsDone !== undefined ? student.projectsDone : ""}</TableCell>
                          )}
                          <TableCell className="p-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  className="hover:bg-primary-50/50 focus:bg-primary-50/50 rounded-full p-2 backdrop-blur-sm transform hover:scale-110 transition-all duration-300 ease-in-out-quart"
                                >
                                  <MoreVertical className="h-4 w-4 text-primary-600" strokeWidth={2} />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="bg-white/90 border-primary-100/50 rounded-xl shadow-xl p-2 backdrop-blur-md animate-in slide-in-from-top">
                                {hasUpdatePermission && (
                                  <DropdownMenuItem
                                    className="flex items-center gap-2 p-2 hover:bg-blue-100/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                    onClick={() => handleEdit(student)}
                                  >
                                    <Pencil className="h-4 w-4 text-blue-600" />
                                    Edit
                                  </DropdownMenuItem>
                                )}
                                {hasDeletePermission && (
                                  <DropdownMenuItem
                                    className="flex items-center gap-2 p-2 hover:bg-destructive/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                    onClick={() => handleDelete(student._id)}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                    Delete
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {filteredStudents.length > 0 && (
                  <Pagination className="mt-4">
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
          </CardContent>
        </Card>
      ) : (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="space-y-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/dashboard" className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-primary-600" />
                        Dashboard
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {formMode === "create" || formMode === "edit" ? (
                      <BreadcrumbLink
                        onClick={() => {
                          setView("table");
                          setSelectedStudentId(null);
                          setNameSuggestions([]);
                        }}
                        className="cursor-pointer"
                      >
                        Performance
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>Performance</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {(formMode === "create" || formMode === "edit") && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>
                          {formMode === "edit" ? "Update Student Performance" : "Create Student Performance"}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
              <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                {formMode === "edit" ? "Update Student Performance" : "Create Student Performance"}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="p-6 bg-white/90 border-primary-100/50 rounded-xl shadow-md backdrop-blur-md animate-in slide-in-from-top">
              <p className="text-primary-700 mb-6">
                {formMode === "edit" ? "Select a student and update their performance details." : "Select a student to create a new performance record."}
              </p>
              <Form {...performanceForm}>
                <form onSubmit={performanceForm.handleSubmit(handleFormSubmit)} className="space-y-6">
                  <FormField
                    control={performanceForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="flex flex-col relative">
                        <FormLabel className="text-primary-900">Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Enter student name"
                            onChange={(e) => handleNameChange(e.target.value)}
                            className="bg-white/90 border-primary-200/50 rounded-lg text-gray-900"
                          />
                        </FormControl>
                        {nameSuggestions.length > 0 && (
                          <ul className="absolute top-full left-0 w-full bg-white/90 border-primary-200/50 rounded-lg shadow-lg max-h-40 overflow-y-auto z-10">
                            {nameSuggestions.map((name) => (
                              <li
                                key={name}
                                className="p-2 hover:bg-primary-50/80 cursor-pointer transition-all duration-300 ease-in-out-quart"
                                onClick={() => handleNameSelect(name)}
                              >
                                {name}
                              </li>
                            ))}
                          </ul>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={performanceForm.control}
                    name="performance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-primary-900">Performance</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={!isEditFieldsEnabled}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-white/90 border-primary-200/50 rounded-lg text-gray-900">
                              <SelectValue placeholder="Select performance" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white rounded-lg border,out/50 border-primary-200/50">
                            <SelectItem value="Average">Average</SelectItem>
                            <SelectItem value="Good">Good</SelectItem>
                            <SelectItem value="Excellent">Excellent</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={performanceForm.control}
                    name="projectsDone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-primary-900">Projects Done</FormLabel>
                        <FormControl>
                          <div className="flex flex-col gap-2">
                            <input
                              type="range"
                              min="0"
                              max="50"
                              step="1"
                              value={field.value || 0}
                              onChange={(e) => {
                                field.onChange(Number(e.target.value));
                                e.target.style.setProperty('--value', e.target.value);
                              }}
                              disabled={!isEditFieldsEnabled}
                              className="w-full rounded-full appearance-none cursor-pointer disabled:opacity-80"
                              style={{ '--value': field.value || 0 }}
                            />
                            <span className="text-gray-900 text-sm text-center">{field.value || 0}</span>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="border-primary-200/50 rounded-lg text-gray-900 hover:bg-gray-100/50"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105"
                      disabled={!isEditFieldsEnabled}
                    >
                      {formMode === "edit" ? "Save" : "Create"}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </CardContent>
        </Card>
      )}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px] bg-white/90 rounded-lg border-primary-200/50 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Confirm Deletion</DialogTitle>
            <DialogDescription className="text-gray-700">
              Are you sure you want to delete this student? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={cancelDelete}
              className="bg-gray-100/80 hover:bg-gray-200/60 text-gray-900 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <DialogContent className="sm:max-w-[425px] bg-white/90 rounded-lg border-primary-200/50 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Confirm Bulk Deletion</DialogTitle>
            <DialogDescription className="text-gray-700">
              Are you sure you want to delete {selectedRows.length} student(s)? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={cancelBulkDelete}
              className="bg-gray-100/80 hover:bg-gray-200/60 text-gray-900 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmBulkDelete}
              className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default Performance;