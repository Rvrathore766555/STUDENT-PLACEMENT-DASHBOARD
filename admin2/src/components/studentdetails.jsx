import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Edit,
  Trash2,
  MoreVertical,
  Book,
  Eye,
  Download,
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import InternshipForm from "./InternshipForm";
import axios from "axios";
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
import DOMPurify from "dompurify";
import { schema } from "./studentdetailsvalidation";
import SearchBar from "@/components/SearchBar";
import { Calendar } from "@/components/ui/calendar";
import { format, isValid } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { exportToExcel } from "../utils/exportToExcel";
import NoDataGif from "@/assets/No data.gif";

function StudentDetails({ internships, fetchInternships, setIsInternshipMenuOpen, isLoading, error }) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [internshipToDelete, setInternshipToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [toastState, setToastState] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [isAddingDetails, setIsAddingDetails] = useState(false);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const initialDefaultColumns = {
    name: true,
    email: true,
    phoneNo: true,
    alignedInternship: true,
    skills: false,
    batch: false,
    courseName: false,
    companyName: false,
    hrRound: false,
    techRound: false,
    resume: false,
    startYear: false,
    endYear: false,
    domain: false,
  };
  const [visibleColumns, setVisibleColumns] = useState(() => {
    const savedColumns = localStorage.getItem("visibleColumns");
    return savedColumns ? JSON.parse(savedColumns) : initialDefaultColumns;
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editFormData, setEditFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [countryCodes, setCountryCodes] = useState([]);
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [hasViewPermission, setHasViewPermission] = useState(false);
  const [hasCreatePermission, setHasCreatePermission] = useState(false);
  const [hasUpdatePermission, setHasUpdatePermission] = useState(false);
  const [hasDeletePermission, setHasDeletePermission] = useState(false);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);
  const [permissionError, setPermissionError] = useState(null);
  const navigate = useNavigate();

  const alwaysVisibleColumns = ["name", "email", "phoneNo", "alignedInternship"];
  const optionalColumns = [
    { key: "batch", label: "Batch" },
    { key: "courseName", label: "Course" },
    { key: "companyName", label: "Company" },
    { key: "skills", label: "Skills" },
    { key: "hrRound", label: "HR Round" },
    { key: "techRound", label: "Tech Round" },
    { key: "resume", label: "Resume" },
    { key: "startYear", label: "Start Year" },
    { key: "endYear", label: "End Year" },
    { key: "domain", label: "Domain" },
  ];

  const columnConfig = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email ID" },
    { key: "phoneNo", label: "Phone Number" },
    { key: "alignedInternship", label: "Internship" },
    { key: "batch", label: "Batch" },
    { key: "courseName", label: "Course" },
    { key: "companyName", label: "Company" },
    { key: "skills", label: "Skills" },
    { key: "hrRound", label: "HR Round" },
    { key: "techRound", label: "Tech Round" },
    { key: "resume", label: "Resume" },
    { key: "startYear", label: "Start Year" },
    { key: "endYear", label: "End Year" },
    { key: "domain", label: "Domain" },
  ];

  const handleExportToExcel = () => {
    exportToExcel(filteredInternships, "Student_Internships", columnConfig);
  };

  const refreshTokenAndRetry = async (callback) => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        setPermissionError("No refresh token found. Please log in again.");
        setHasDeletePermission(false);
        navigate("/login");
        return false;
      }
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/refresh-token`,
        { refreshToken },
        { headers: { "Content-Type": "application/json" } }
      );
      if (response.status === 200) {
        localStorage.setItem("token", response.data.accessToken);
        return await callback();
      } else {
        throw new Error("Failed to refresh token");
      }
    } catch (error) {
      console.error("Token refresh error:", error.message);
      setPermissionError("Session expired. Please log in again.");
      setHasDeletePermission(false);
      navigate("/login");
      return false;
    }
  };

  const fetchUserPermissions = async () => {
    setIsLoadingPermissions(true);
    setHasDeletePermission(false);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No authentication token found");
        setPermissionError("No authentication token found. Please log in again.");
        setHasViewPermission(false);
        setHasCreatePermission(false);
        setHasUpdatePermission(false);
        setHasDeletePermission(false);
        setShowDeleteMode(false);
        setSelectedRows([]);
        navigate("/login");
        return false;
      }
      console.log("Fetching permissions with token:", token.slice(0, 10) + "...");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const permissions = response.data.user?.role?.permissions || [];
      console.log("Raw permissions response:", response.data);
      console.log("Processed permissions array:", permissions);
      console.log("Checking for StudentDetail:Delete:", permissions.includes("StudentDetail:Delete"));
      setHasViewPermission(permissions.includes("StudentDetail:View"));
      setHasCreatePermission(permissions.includes("StudentDetail:Create"));
      setHasUpdatePermission(permissions.includes("StudentDetail:Update"));
      setHasDeletePermission(permissions.includes("StudentDetail:Delete"));
      setPermissionError(null);
      if (!permissions.includes("StudentDetail:View")) {
        toast.error("You do not have permission to view student data.");
        navigate("/dashboard");
        return false;
      }
      return true;
    } catch (error) {
      console.error("Error fetching permissions:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      if (error.response?.status === 401) {
        return await refreshTokenAndRetry(fetchUserPermissions);
      } else if (error.response?.status === 403) {
        setPermissionError("Access denied: Insufficient permissions.");
        setHasDeletePermission(false);
        setShowDeleteMode(false);
        setSelectedRows([]);
        navigate("/dashboard");
        return false;
      } else {
        setPermissionError("Failed to fetch permissions.");
        setHasDeletePermission(false);
        setShowDeleteMode(false);
        setSelectedRows([]);
        toast.error("Failed to fetch permissions.");
        return false;
      }
    } finally {
      setIsLoadingPermissions(false);
      console.log("Final permission states:", {
        hasViewPermission,
        hasCreatePermission,
        hasUpdatePermission,
        hasDeletePermission,
      });
    }
  };

  useEffect(() => {
    fetchUserPermissions();
  }, []);

  useEffect(() => {
    if (!hasDeletePermission) {
      setShowDeleteMode(false);
      setSelectedRows([]);
      console.log("Reset showDeleteMode and selectedRows due to lack of delete permission");
    }
  }, [hasDeletePermission]);

  useEffect(() => {
    console.log("Current states:", {
      selectedRows,
      hasDeletePermission,
      showDeleteMode,
      isLoadingPermissions,
    });
  }, [selectedRows, hasDeletePermission, showDeleteMode, isLoadingPermissions]);

  const parseDateString = (dateString) => {
    if (!dateString || typeof dateString !== 'string') return null;
    const sanitizedDate = DOMPurify.sanitize(dateString.trim());
    if (!/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(sanitizedDate)) {
      return null;
    }
    const [day, month, year] = sanitizedDate.split("/").map(Number);
    const date = new Date(year, month - 1, day);
    return isValid(date) ? date : null;
  };

  const formatDateToDDMMYYYY = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "N/A";
    return format(date, "dd/MM/yyyy");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStartDate(null);
    setEndDate(null);
    setCurrentPage(1);
  };

  useEffect(() => {
    console.log("Internships received in StudentDetails:", internships);
  }, [internships]);

  useEffect(() => {
    const fetchCountryCodes = async () => {
      try {
        const response = await axios.get("https://restcountries.com/v3.1/all?fields=name,idd");
        const countries = response.data
          .map((country) => {
            const code = country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : "");
            return {
              code: code || "+00",
              country: country.name.common,
              phoneLength: code === "+91" ? 10 : code === "+1" ? 10 : code === "+44" ? 10 : code === "+61" ? 9 : code === "+81" ? 10 : code === "+86" ? 11 : code === "+33" ? 9 : code === "+49" ? 10 : code === "+55" ? 11 : 10,
              pattern: code === "+91" ? /^[6-9]\d{9}$/ : code === "+1" ? /^\d{10}$/ : code === "+44" ? /^\d{10}$/ : code === "+61" ? /^\d{9}$/ : code === "+81" ? /^\d{10}$/ : code === "+86" ? /^\d{11}$/ : code === "+33" ? /^\d{9}$/ : code === "+49" ? /^\d{10}$/ : code === "+55" ? /^\d{11}$/ : /^\d{9,11}$/,
            };
          })
          .filter((c) => c.code !== "+00")
          .sort((a, b) => a.country.localeCompare(b.country));
        
        const indiaIndex = countries.findIndex((c) => c.code === "+91");
        if (indiaIndex !== -1) {
          const india = countries.splice(indiaIndex, 1)[0];
          countries.unshift(india);
        }
  
        setCountryCodes(countries);
        setPhoneCountryCode("+91");
      } catch (error) {
        console.error("Error fetching countries:", error);
        setCountryCodes([
          { code: "+91", country: "India", phoneLength: 10, pattern: /^[6-9]\d{9}$/ },
          { code: "+1", country: "United States", phoneLength: 10, pattern: /^\d{10}$/ },
          { code: "+44", country: "United Kingdom", phoneLength: 10, pattern: /^\d{10}$/ },
        ]);
        setPhoneCountryCode("+91");
      }
    };
    fetchCountryCodes();
  }, []);

  useEffect(() => {
    if (selectedInternship) {
      setEditFormData({
        name: selectedInternship.name || "",
        batch: selectedInternship.batch || "",
        courseName: selectedInternship.courseName || "",
        alignedInternship: selectedInternship.alignedInternship || "",
        companyName: selectedInternship.companyName || "",
        skills: Array.isArray(selectedInternship.skills)
          ? selectedInternship.skills.join(", ")
          : "",
        hrRound: selectedInternship.hrRound || "",
        techRound: selectedInternship.techRound || "",
        email: selectedInternship.email || "",
        phoneNo: selectedInternship.phoneNo || "",
        phoneCountryCode: selectedInternship.phoneCountryCode || "+91",
        startYear: selectedInternship.startYear || "",
        endYear: selectedInternship.endYear || "",
        domain: selectedInternship.domain || "",
      });
      setPhoneCountryCode(selectedInternship.phoneCountryCode || "+91");
    }
  }, [selectedInternship]);

  useEffect(() => {
    localStorage.setItem("visibleColumns", JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  const showToast = (message, type = "success") => {
    setToastState({ show: true, message, type });
    setTimeout(() => {
      setToastState({ show: false, message: "", type: "success" });
    }, 3000);
  };

  const handleRowSelect = (id) => {
    console.log("handleRowSelect called with id:", id);
    if (!id || typeof id !== "string") {
      console.warn("Invalid or missing ID in handleRowSelect");
      toast.error("Cannot select row: Invalid ID");
      return;
    }
    setSelectedRows((prev) => {
      const newSelectedRows = prev.includes(id)
        ? prev.filter((rowId) => rowId !== id)
        : [...prev, id];
      console.log("Updated selectedRows:", newSelectedRows);
      return newSelectedRows;
    });
  };

  const handleSelectAll = () => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const currentPageItems = filteredInternships.slice(startIndex, endIndex);
    const validItems = currentPageItems.filter((item) => item._id && typeof item._id === "string");

    console.log("handleSelectAll called, valid items:", validItems.map(item => item._id));
    
    const allSelectedOnPage = validItems.every((item) =>
      selectedRows.includes(item._id)
    );

    if (allSelectedOnPage) {
      setSelectedRows((prev) =>
        prev.filter((id) => !validItems.some((item) => item._id === id))
      );
    } else {
      setSelectedRows((prev) => [
        ...prev.filter((id) => !validItems.some((item) => item._id === id)),
        ...validItems.map((item) => item._id),
      ]);
    }
  };

  const handleColumnToggle = (columnKey) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnKey]: !prev[columnKey],
    }));
  };

  const handleSelectAllColumns = () => {
    const newVisibleColumns = {};
    optionalColumns.forEach((col) => {
      newVisibleColumns[col.key] = true;
    });
    setVisibleColumns(newVisibleColumns);
  };

  const handleAddDetails = () => {
    if (!hasCreatePermission) {
      toast.error("You do not have permission to add student data.");
      return;
    }
    setIsAddingDetails(true);
    setIsEditing(false);
    setSelectedInternship(null);
  };

  const handleFormSubmitSuccess = () => {
    setIsAddingDetails(false);
    setIsEditing(false);
    setSelectedInternship(null);
    fetchInternships();
    showToast(`Internship ${isEditing ? "updated" : "added"} successfully`, "success");
    setCurrentPage(1);
  };

  const handleEditClick = (internship) => {
    if (!hasUpdatePermission) {
      toast.error("You do not have permission to edit student data.");
      return;
    }
    setSelectedInternship(internship);
    setIsEditing(true);
    setIsAddingDetails(false);
  };

  const handleDeleteClick = (internshipId) => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete student data.");
      return;
    }
    setInternshipToDelete(internshipId);
    setIsDeleteModalOpen(true);
  };

  const handleToggleDeleteMode = () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete student data.");
      return;
    }
    setShowDeleteMode((prev) => {
      const newState = !prev;
      console.log("Toggling showDeleteMode to:", newState);
      if (!newState) {
        setSelectedRows([]);
      }
      return newState;
    });
  };

  const handleBulkDeleteClick = () => {
    console.log("handleBulkDeleteClick called, selectedRows:", selectedRows);
    if (selectedRows.length > 0) {
      console.log("Opening bulk delete modal");
      setIsBulkDeleteModalOpen(true);
    } else {
      console.warn("Bulk delete blocked: No rows selected");
      toast.error("Please select at least one row to delete.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete student data.");
      return;
    }
    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/internships/${internshipToDelete}`,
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
      setSelectedRows([]);
      setCurrentPage(1);
      showToast("Internship deleted successfully", "success");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete internship";
      showToast(errorMessage, "error");
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (!hasDeletePermission) {
      console.warn("Bulk delete confirm blocked: No delete permission");
      toast.error("You do not have permission to delete student data.");
      return;
    }
    console.log("Confirming bulk delete for IDs:", selectedRows);
    try {
      await Promise.all(
        selectedRows.map(async (id) => {
          if (!id || typeof id !== "string") {
            throw new Error(`Invalid ID: ${id}`);
          }
          const response = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/internships/${id}`, {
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
      setShowDeleteMode(false);
      setCurrentPage(1);
      showToast("Selected internships deleted successfully", "success");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete selected internships";
      console.error("Bulk delete error:", errorMessage);
      showToast(errorMessage, "error");
    }
  };

  const validatePhoneNumber = (number, countryCode) => {
    const selectedCountry = countryCodes.find((c) => c.code === countryCode) || {
      phoneLength: 10,
      country: "Unknown",
      pattern: /^\d{10}$/,
    };
    return number.length === selectedCountry.phoneLength && selectedCountry.pattern.test(number);
  };

  const validateForm = async () => {
    try {
      const dataToValidate = {
        ...editFormData,
        phoneNo: editFormData.phoneNo || "",
      };
      await schema.validate(dataToValidate, { abortEarly: false });
      if (!validatePhoneNumber(editFormData.phoneNo || "", phoneCountryCode)) {
        setFormErrors({
          phoneNo: `Phone number must be valid for ${countryCodes.find((c) => c.code === phoneCountryCode)?.country || "selected country"}`,
        });
        return false;
      }
      setFormErrors({});
      return true;
    } catch (err) {
      const errors = {};
      err.inner.forEach((error) => {
        errors[error.path] = error.message;
      });
      setFormErrors(errors);
      return false;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleCountryCodeChange = (e) => {
    setPhoneCountryCode(e.target.value);
    setEditFormData((prev) => ({ ...prev, phoneCountryCode: e.target.value }));
    setFormErrors((prev) => ({ ...prev, phoneNo: "" }));
  };

  const handleEditSubmit = async () => {
    if (!hasUpdatePermission) {
      toast.error("You do not have permission to edit student data.");
      return;
    }
    if (!(await validateForm())) {
      showToast("Please fix the form errors", "error");
      return;
    }

    try {
      const updatedData = {
        name: editFormData.name || selectedInternship.name,
        email: editFormData.email || selectedInternship.email,
        phoneNo: editFormData.phoneNo || selectedInternship.phoneNo,
        phoneCountryCode: phoneCountryCode || selectedInternship.phoneCountryCode,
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
        hrRound: editFormData.hrRound || selectedInternship.hrRound,
        techRound: editFormData.techRound || selectedInternship.techRound,
        alignedInternship:
          editFormData.alignedInternship || selectedInternship.alignedInternship,
        companyName: editFormData.companyName || selectedInternship.companyName,
        domain: editFormData.domain || selectedInternship.domain,
      };

      const internshipId = selectedInternship?._id?.trim();
      if (!internshipId) {
        throw new Error("Invalid internship ID");
      }

      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/internships/${internshipId}`,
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
      setFormErrors({});
      showToast("Internship updated successfully", "success");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Error updating internship";
      showToast(errorMessage, "error");
    }
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setSelectedInternship(null);
    setEditFormData({});
    setFormErrors({});
    setPhoneCountryCode("+91");
  };

  const handleAddCancel = () => {
    setIsAddingDetails(false);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedInternships = Array.isArray(internships)
    ? [...internships].sort((a, b) => {
        const fieldA = a[sortField] || "";
        const fieldB = b[sortField] || "";
        if (sortField === "createdAt") {
          return sortDirection === "desc"
            ? new Date(fieldB) - new Date(fieldA)
            : new Date(fieldA) - new Date(fieldB);
        }
        if (sortDirection === "asc") {
          return fieldA.toString().localeCompare(fieldB.toString());
        } else {
          return fieldB.toString().localeCompare(fieldB.toString());
        }
      })
    : [];

  const filteredInternships = sortedInternships.filter((item) => {
    const matchesSearch =
      (item.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (item.courseName?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (Array.isArray(item.skills) ? item.skills.join(", ").toLowerCase().includes(searchQuery.toLowerCase()) : false);

    const internshipStartDate = parseDateString(item.startDate);
    const internshipEndDate = parseDateString(item.endDate);

    let matchesDate = true;
    if (startDate && internshipStartDate) {
      matchesDate = matchesDate && internshipStartDate >= startDate;
    }
    if (endDate && internshipEndDate) {
      matchesDate = matchesDate && internshipEndDate <= endDate;
    }

    return matchesSearch && matchesDate;
  });

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedInternships = filteredInternships.slice(startIndex, endIndex);

  if (isLoadingPermissions) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  if (!hasViewPermission) {
    return (
      <div className="flex justify-center items-center h-screen flex-col gap-4">
        <p className="text-red-500 font-medium">
          Access denied: You need StudentDetail:View permission to access this page. Contact admin.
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
                  {isEditing || isAddingDetails ? (
                    <BreadcrumbLink
                      href="#"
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
              {!isEditing && !isAddingDetails && !isLoadingPermissions && (
                <div className="flex gap-2">
                  <Button
                    className="btn-primary flex items-center gap-2"
                    onClick={handleAddDetails}
                    disabled={!hasCreatePermission}
                  >
                    Add Details
                  </Button>
                  <Button
                    className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
                    onClick={handleExportToExcel}
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        className="bg-primary text-white flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 bg-white/90 border border-primary-100/50 rounded-xl shadow-xl p-4 backdrop-blur-md">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-primary-900">
                            Select Columns
                          </span>
                          <Button
                            variant="link"
                            size="sm"
                            className="text-primary-600 hover:text-primary-800"
                            onClick={handleSelectAllColumns}
                          >
                            Select All
                          </Button>
                        </div>
                        {optionalColumns.map((col) => (
                          <div
                            key={col.key}
                            className="flex items-center gap-2"
                          >
                            <Checkbox
                              id={col.key}
                              checked={visibleColumns[col.key]}
                              onCheckedChange={() =>
                                handleColumnToggle(col.key)
                              }
                              className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                            />
                            <Label
                              htmlFor={col.key}
                              className="text-primary-800"
                            >
                              {col.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  {hasDeletePermission && (
                    <Button
                      onClick={handleToggleDeleteMode}
                      className={`bg-destructive hover:bg-destructive-500 text-white flex items-center gap-2 ${
                        showDeleteMode ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground" : ""
                      }`}
                    >
                      {showDeleteMode ? "Cancel Delete" : "Delete"}
                    </Button>
                  )}
                  {hasDeletePermission && showDeleteMode && (
                    <Button
                      onClick={handleBulkDeleteClick}
                      className="bg-destructive hover:bg-destructive-500 text-white flex items-center gap-2"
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
                  <div className="col-span-3">
                    <Input
                      id="name"
                      name="name"
                      value={editFormData.name}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.name ? 'border-red-500' : ''}`}
                    />
                    {formErrors.name && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="batch"
                    className="text-right font-medium text-primary-700"
                  >
                    Batch
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="batch"
                      name="batch"
                      value={editFormData.batch}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.batch ? 'border-red-500' : ''}`}
                    />
                    {formErrors.batch && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.batch}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="courseName"
                    className="text-right font-medium text-primary-700"
                  >
                    Course
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="courseName"
                      name="courseName"
                      value={editFormData.courseName}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.courseName ? 'border-red-500' : ''}`}
                    />
                    {formErrors.courseName && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.courseName}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="alignedInternship"
                    className="text-right font-medium text-primary-700"
                  >
                    Internship
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="alignedInternship"
                      name="alignedInternship"
                      value={editFormData.alignedInternship}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.alignedInternship ? 'border-red-500' : ''}`}
                    />
                    {formErrors.alignedInternship && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.alignedInternship}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="companyName"
                    className="text-right font-medium text-primary-700"
                  >
                    Company
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="companyName"
                      name="companyName"
                      value={editFormData.companyName}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.companyName ? 'border-red-500' : ''}`}
                    />
                    {formErrors.companyName && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.companyName}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="skills"
                    className="text-right font-medium text-primary-700"
                  >
                    Skills
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="skills"
                      name="skills"
                      value={editFormData.skills}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.skills ? 'border-red-500' : ''}`}
                      placeholder="Enter skills separated by commas"
                    />
                    {formErrors.skills && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.skills}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="hrRound"
                    className="text-right font-medium text-primary-700"
                  >
                    HR Round
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="hrRound"
                      name="hrRound"
                      value={editFormData.hrRound}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.hrRound ? 'border-red-500' : ''}`}
                    />
                    {formErrors.hrRound && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.hrRound}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="techRound"
                    className="text-right font-medium text-primary-700"
                  >
                    Tech Round
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="techRound"
                      name="techRound"
                      value={editFormData.techRound}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.techRound ? 'border-red-500' : ''}`}
                    />
                    {formErrors.techRound && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.techRound}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="email"
                    className="text-right font-medium text-primary-700"
                  >
                    Email ID
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="email"
                      name="email"
                      value={editFormData.email}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.email ? 'border-red-500' : ''}`}
                    />
                    {formErrors.email && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="phoneNo"
                    className="text-right font-medium text-primary-700"
                  >
                    Phone Number
                  </Label>
                  <div className="col-span-3 flex gap-3">
                    <select
                      id="phoneCountryCode"
                      value={phoneCountryCode}
                      onChange={handleCountryCodeChange}
                      className={`h-10 w-24 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.phoneNo ? 'border-red-500' : ''}`}
                    >
                      {countryCodes.map(({ code, country }) => (
                        <option key={code} value={code}>
                          {code} ({country})
                        </option>
                      ))}
                    </select>
                    <Input
                      id="phoneNo"
                      name="phoneNo"
                      value={editFormData.phoneNo}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.phoneNo ? 'border-red-500' : ''}`}
                    />
                  </div>
                  {formErrors.phoneNo && (
                    <p className="text-red-500 text-sm mt-1 ml-32">{formErrors.phoneNo}</p>
                  )}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="startYear"
                    className="text-right font-medium text-primary-700"
                  >
                    Start Year
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="startYear"
                      name="startYear"
                      value={editFormData.startYear}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.startYear ? 'border-red-500' : ''}`}
                    />
                    {formErrors.startYear && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.startYear}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="endYear"
                    className="text-right font-medium text-primary-700"
                  >
                    End Year
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="endYear"
                      name="endYear"
                      value={editFormData.endYear}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.endYear ? 'border-red-500' : ''}`}
                    />
                    {formErrors.endYear && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.endYear}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label
                    htmlFor="domain"
                    className="text-right font-medium text-primary-700"
                  >
                    Domain
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="domain"
                      name="domain"
                      value={editFormData.domain}
                      onChange={handleInputChange}
                      className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.domain ? 'border-red-500' : ''}`}
                    />
                    {formErrors.domain && (
                      <p className="text-red-500 text-sm mt-1">{formErrors.domain}</p>
                    )}
                  </div>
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
                  disabled={!hasUpdatePermission}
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
              <InternshipForm
                onSubmitSuccess={handleFormSubmitSuccess}
                onCancel={handleAddCancel}
              />
            </div>
          ) : (
            <>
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
              {isLoading && (
                <div className="flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary-600"></div>
                </div>
              )}
              {error && !isLoading && (
                <p className="text-center text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 animate-in slide-in-from-top backdrop-blur-sm">
                  {error}
                </p>
              )}
              {!isLoading && !error && !Array.isArray(internships) && (
                <p className="text-center text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 animate-in slide-in-from-top backdrop-blur-sm">
                  Error: Invalid internship data format
                </p>
              )}
              {!isLoading && !error && Array.isArray(internships) && filteredInternships.length === 0 && (
                <div className="flex justify-center items-center py-8">
                  <img
                    src={NoDataGif}
                    alt="No Data Available"
                    className="max-w-[300px] w-full h-auto rounded-lg"
                  />
                </div>
              )}
              {!isLoading && !error && Array.isArray(internships) && filteredInternships.length > 0 && (
                <>
                  <div className="overflow-x-auto">
                    <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md">
                      <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                        <TableRow className="border-b border-primary-200/50">
                          {hasDeletePermission && showDeleteMode && (
                            <TableHead className="p-4 text-base font-bold text-primary-900 text-left">
                              <Checkbox
                                checked={paginatedInternships.every((item) =>
                                  selectedRows.includes(item._id)
                                )}
                                onCheckedChange={handleSelectAll}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableHead>
                          )}
                          {alwaysVisibleColumns.map((col) => (
                            <TableHead
                              key={col}
                              className="p-4 text-base font-bold text-primary-900 text-left"
                            >
                              {col === "name" ? "Name" : col === "email" ? "Email ID" : col === "phoneNo" ? "Phone Number" : "Internship"}
                            </TableHead>
                          ))}
                          {optionalColumns
                            .filter((col) => visibleColumns[col.key])
                            .map((col) => (
                              <TableHead
                                key={col.key}
                                className="p-4 text-base font-bold text-primary-900 text-left"
                              >
                                {col.label}
                              </TableHead>
                            ))}
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-left">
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
                            {hasDeletePermission && showDeleteMode && (
                              <TableCell className="p-4 text-left">
                                <Checkbox
                                  checked={selectedRows.includes(item._id)}
                                  onCheckedChange={() =>
                                    handleRowSelect(item._id)
                                  }
                                  className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                  disabled={!item._id}
                                />
                              </TableCell>
                            )}
                            <TableCell className="p-4 font-medium text-primary-900 text-left">
                              {item.name}
                            </TableCell>
                            <TableCell className="p-4 text-primary-800 text-left">
                              {item.email || "N/A"}
                            </TableCell>
                            <TableCell className="p-4 text-primary-800 text-left">
                              {item.phoneCountryCode || ""} {item.phoneNo || "N/A"}
                            </TableCell>
                            <TableCell className="p-4 text-primary-800 text-left">
                              {item.alignedInternship}
                            </TableCell>
                            {optionalColumns
                              .filter((col) => visibleColumns[col.key])
                              .map((col) => (
                                <TableCell
                                  key={col.key}
                                  className="p-4 text-primary-800 text-left"
                                >
                                  {col.key === "skills" ? (
                                    Array.isArray(item.skills)
                                      ? item.skills.join(", ")
                                      : "N/A"
                                  ) : col.key === "resume" ? (
                                    item.resume ? (
                                      <a
                                        href={`${import.meta.env.VITE_API_BASE_URL}/${item.resume}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary-600 hover:text-primary-800 hover:underline transition-all duration-300 ease-in-out-quart"
                                      >
                                        View
                                      </a>
                                    ) : (
                                      "N/A"
                                    )
                                  ) : col.key === "hrRound" ||
                                    col.key === "techRound" ? (
                                    item[col.key] === "Yes" ? "Yes" : "No"
                                  ) : (
                                    item[col.key] || "N/A"
                                  )}
                                </TableCell>
                              ))}
                            <TableCell className="p-4 text-left">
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
                                    disabled={!hasUpdatePermission}
                                  >
                                    <Edit className="h-4 w-4 text-primary-600" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="flex items-center gap-2 p-2 hover:bg-destructive/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                    onClick={() =>
                                      handleDeleteClick(item._id)
                                    }
                                    disabled={!hasDeletePermission || !item._id}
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
                  <Pagination
                    totalItems={filteredInternships.length}
                    currentPage={currentPage}
                    rowsPerPage={rowsPerPage}
                    onPageChange={(page) => setCurrentPage(page)}
                    onRowsPerPageChange={(rows) => {
                      setRowsPerPage(rows);
                      setCurrentPage(1);
                    }}
                    className="mt-4"
                  />
                </>
              )}
            </>
          )}
        </CardContent>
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
                disabled={!hasDeletePermission}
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
                  setShowDeleteMode(false);
                }}
                className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmBulkDelete}
                className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                disabled={!hasDeletePermission}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Card>
    </main>
  );
}

StudentDetails.defaultProps = {
  internships: [],
};

export default StudentDetails;