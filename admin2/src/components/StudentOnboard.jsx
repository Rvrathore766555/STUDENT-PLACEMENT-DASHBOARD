import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import DOMPurify from "dompurify";
import { Input } from "@/components/ui/input";
import NoDataGif from "@/assets/No data.gif";
import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  CalendarIcon,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Trash2,
  Edit,
  Award,
  Eye,
  Download,
} from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { onboardSchema } from "./onboardvalidation";
import SearchBar from "@/components/SearchBar";
import * as XLSX from "xlsx";

// Sanitize input to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input === "string") {
    return DOMPurify.sanitize(input.trim(), {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: {},
    });
  }
  return input;
};

const StudentOnboard = () => {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNo: "",
    internshipstartdate: null,
    internshipenddate: null,
    startYear: "",
    endYear: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [nameOptions, setNameOptions] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editStudentId, setEditStudentId] = useState(null);
  const [completedRows, setCompletedRows] = useState(new Set());
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteStudentId, setDeleteStudentId] = useState(null);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const tableRef = useRef(null);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [userPermissions, setUserPermissions] = useState([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);

  const initialDefaultColumns = {
    batch: false,
    courseName: false,
    internshipstartdate: true,
    internshipCompletion: true,
    companyName: false,
    skills: true,
    hrRound: false,
    techRound: false,
    resume: false,
    hrContact: false,
  };

  const [visibleColumns, setVisibleColumns] = useState(() => {
    const savedColumns = localStorage.getItem("onboardVisibleColumns");
    return savedColumns ? JSON.parse(savedColumns) : initialDefaultColumns;
  });

  useEffect(() => {
    localStorage.setItem("onboardVisibleColumns", JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  const fetchUserPermissions = async (retry = false) => {
    setIsLoadingPermissions(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("No authentication token found. Please log in again.");
        navigate("/login");
        return;
      }
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const permissions = response.data.user.role.permissions || [];
      setUserPermissions(permissions);
      if (!permissions.includes("StudentOnboard:View")) {
        toast.error("You do not have permission to view students.");
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Error fetching user permissions:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      if (error.response?.status === 403 || error.response?.status === 401) {
        if (!retry) await refreshTokenAndRetry();
        else {
          toast.error(
            error.response?.status === 403
              ? "Access denied: Insufficient permissions. Contact admin."
              : "Session expired. Please log in again."
          );
          navigate("/login");
        }
      } else {
        toast.error(
          error.response?.data?.message || "Failed to fetch permissions. Please try again."
        );
      }
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  const refreshTokenAndRetry = async () => {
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
      await fetchUserPermissions(true);
    } catch (error) {
      console.error("Token refresh failed:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error("Failed to refresh session. Please log in again.");
      navigate("/login");
    }
  };

  const coreColumns = ["name", "email", "phoneNo", "alignedInternship"];
  const optionalColumns = [
    { key: "batch", label: "Batch" },
    { key: "courseName", label: "Course" },
    { key: "internshipstartdate", label: "Internship Start Date" },
    { key: "internshipCompletion", label: "Internship Completion" },
    { key: "companyName", label: "Company" },
    { key: "skills", label: "Skills" },
    { key: "hrRound", label: "HR Round" },
    { key: "techRound", label: "Tech Round" },
    { key: "resume", label: "Resume" },
    { key: "hrContact", label: "HR Contact" },
  ];

  const columnConfig = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email ID" },
    { key: "phoneNo", label: "Phone Number" },
    { key: "alignedInternship", label: "Internship" },
    { key: "batch", label: "Batch" },
    { key: "courseName", label: "Course" },
    { key: "internshipstartdate", label: "Internship Start Date" },
    { key: "internshipCompletion", label: "Internship Completion" },
    { key: "companyName", label: "Company" },
    { key: "skills", label: "Skills" },
    { key: "hrRound", label: "HR Round" },
    { key: "techRound", label: "Tech Round" },
    { key: "resume", label: "Resume" },
    { key: "hrContact", label: "HR Contact" },
  ];

  const handleExportToExcel = () => {
    try {
      // Prepare data for Excel
      const exportData = filteredStudents.map((item) => ({
        Name: item.name || "N/A",
        "Email ID": item.email || "N/A",
        "Phone Number": item.phoneNo || "N/A",
        Internship: item.alignedInternship || "N/A",
        Batch: item.batch || "N/A",
        Course: item.courseName || "N/A",
        "Internship Start Date": item.internshipstartdate || "N/A",
        "Internship Completion": item.isCompleted ? formatDateToDDMMYYYY(parseDateString(item.internshipCompletionDate)) || "N/A" : "Not Completed",
        Company: item.companyName || "N/A",
        Skills: Array.isArray(item.skills) ? item.skills.join(", ") : "N/A",
        "HR Round": item.hrRound || "N/A",
        "Tech Round": item.techRound || "N/A",
        Resume: item.resume ? `${import.meta.env.VITE_API_BASE_URL}/${item.resume}` : "N/A",
        "HR Contact": item.hrContact || "N/A",
      }));

      // Create a worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Create a workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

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
      link.download = "Student_Onboarding.xlsx";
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

  const handleColumnToggle = (columnKey) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnKey]: !prev[columnKey],
    }));
  };

  const handleSelectAllColumns = () => {
    setVisibleColumns({
      batch: true,
      courseName: true,
      internshipstartdate: true,
      internshipCompletion: true,
      companyName: true,
      skills: true,
      hrRound: true,
      techRound: true,
      resume: true,
      hrContact: true,
    });
  };

  const formatDateToDDMMYYYY = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const parseDateString = (dateString) => {
    const sanitizedDate = sanitizeInput(dateString);
    if (
      !sanitizedDate ||
      !/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(sanitizedDate)
    )
      return null;
    const [day, month, year] = sanitizedDate.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  const fetchNameSuggestions = async (query) => {
    try {
      const sanitizedQuery = sanitizeInput(query);
      if (!sanitizedQuery) {
        setNameOptions([]);
        return;
      }
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/internships?name=${encodeURIComponent(sanitizedQuery)}`,
        { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
      );
      if (!Array.isArray(response.data)) {
        console.error("Unexpected response format:", response.data);
        toast.error("Invalid data format from internship API.");
        setNameOptions([]);
        return;
      }
      const names = [
        ...new Set(response.data.map((item) => sanitizeInput(item.name))),
      ].filter((name) => name.toLowerCase().includes(sanitizedQuery.toLowerCase()));
      setNameOptions(names);
    } catch (error) {
      console.error("Error fetching name suggestions:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error("Failed to fetch name suggestions.");
      setNameOptions([]);
    }
  };

  const fetchStudentDetails = async (selectedName) => {
    try {
      const sanitizedName = sanitizeInput(selectedName);
      if (!sanitizedName) {
        toast.error("Invalid name selected.");
        return;
      }
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/internships?name=${encodeURIComponent(sanitizedName)}`,
        { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
      );
      if (!Array.isArray(response.data)) {
        console.error("Unexpected response format:", response.data);
        toast.error("Invalid data format from internship API.");
        return;
      }
      const student = response.data.find(
        (item) => item.name === sanitizedName
      );
      if (student) {
        setFormData((prevFormData) => ({
          ...prevFormData,
          name: sanitizeInput(student.name) || "",
          email: sanitizeInput(student.email) || "",
          phoneNo: sanitizeInput(student.phoneNo) || "",
        }));
      } else {
        toast.error("No matching student found.");
      }
    } catch (error) {
      console.error("Error fetching student details:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error("Failed to fetch student details.");
    }
  };

  const fetchFullStudentData = async (selectedName) => {
    try {
      const sanitizedName = sanitizeInput(selectedName);
      if (!sanitizedName) {
        throw new Error("Invalid name selected.");
      }
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/internships?name=${encodeURIComponent(sanitizedName)}`,
        { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
      );
      if (!Array.isArray(response.data)) {
        console.error("Unexpected response format:", response.data);
        throw new Error("Invalid data format from internship API.");
      }
      const student = response.data.find(
        (item) => item.name === sanitizedName
      );
      if (student) {
        return {
          name: sanitizeInput(student.name) || "",
          email: sanitizeInput(student.email) || "",
          phoneNo: sanitizeInput(student.phoneNo) || "",
          batch: student.batch ? sanitizeInput(student.batch.toString()) : "",
          startYear: student.startYear ? sanitizeInput(student.startYear.toString()) : "",
          endYear: student.endYear ? sanitizeInput(student.endYear.toString()) : "",
          courseName: sanitizeInput(student.courseName) || "",
          skills: Array.isArray(student.skills) ? student.skills.map(sanitizeInput) : [],
          resume: sanitizeInput(student.resume) || "",
          hrRound: sanitizeInput(student.hrRound) || "",
          techRound: sanitizeInput(student.techRound) || "",
          alignedInternship: sanitizeInput(student.alignedInternship) || "",
          companyName: sanitizeInput(student.companyName) || "",
          domain: sanitizeInput(student.domain) || "",
          hrContact: student.hrContact ? sanitizeInput(student.hrContact.toString()) : "",
        };
      } else {
        throw new Error("No matching student found.");
      }
    } catch (error) {
      console.error("Error fetching full student data:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      throw error;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: sanitizeInput(value) });
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    const sanitizedValue = sanitizeInput(value);
    setFormData({ ...formData, name: sanitizedValue || "" });
    setFormErrors((prev) => ({ ...prev, name: "" }));
    if (sanitizedValue && sanitizedValue.length > 0) {
      fetchNameSuggestions(sanitizedValue);
    } else {
      setNameOptions([]);
    }
  };

  const handleNameSelect = (value) => {
    const sanitizedValue = sanitizeInput(value);
    setNameOptions([]);
    setFormData((prevFormData) => ({
      ...prevFormData,
      name: sanitizedValue || "",
      email: "",
      phoneNo: "",
    }));
    setFormErrors((prev) => ({ ...prev, name: "", email: "", phoneNo: "" }));
    if (sanitizedValue) {
      fetchStudentDetails(sanitizedValue);
    }
  };

  const formatDate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/students`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const parsedStudents = response.data.data.map((student) => ({
        ...student,
        name: sanitizeInput(student.name),
        email: sanitizeInput(student.email),
        phoneNo: sanitizeInput(student.phoneNo),
        courseName: sanitizeInput(student.courseName),
        alignedInternship: sanitizeInput(student.alignedInternship),
        companyName: sanitizeInput(student.companyName),
        domain: sanitizeInput(student.domain),
        hrContact: sanitizeInput(student.hrContact),
        resume: sanitizeInput(student.resume),
        hrRound: sanitizeInput(student.hrRound),
        techRound: sanitizeInput(student.techRound),
        skills: Array.isArray(student.skills) ? student.skills.map(sanitizeInput) : [],
        internshipstartdate: sanitizeInput(student.internshipstartdate),
        internshipenddate: sanitizeInput(student.internshipenddate),
        internshipCompletionDate: sanitizeInput(student.internshipCompletionDate) || null,
        isCompleted: student.isCompleted || false,
      }));
      const sortedStudents = [...parsedStudents].sort((a, b) =>
        b._id.localeCompare(a._id)
      );
      setStudents(sortedStudents);
      setCompletedRows(
        new Set(sortedStudents.filter((s) => s.isCompleted).map((s) => s._id))
      );
    } catch (error) {
      console.error("Error fetching students:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error("Failed to fetch students.");
    }
  };

  const handleScroll = () => {
    if (tableRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = tableRef.current;
      const isNearTop = scrollTop < 50;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;

      setShowScrollUp(!isNearTop);
      setShowScrollDown(!isNearBottom);
    }
  };

  const validateForm = async (data, isEditing) => {
    try {
      const schema = isEditing ? onboardSchema : onboardSchema.omit(["startYear", "endYear"]);
      await schema.validate(data, { abortEarly: false });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      startYear: formData.startYear ? parseInt(formData.startYear, 10) : undefined,
      endYear: formData.endYear ? parseInt(formData.endYear, 10) : undefined,
    };

    if (!(await validateForm(submissionData, false))) {
      toast.error("Please fix the form errors.");
      return;
    }

    try {
      let fullStudentData;
      try {
        fullStudentData = await fetchFullStudentData(formData.name);
      } catch (error) {
        toast.error("Failed to fetch complete student data: " + error.message);
        return;
      }

      const finalSubmissionData = {
        name: formData.name,
        email: formData.email,
        phoneNo: formData.phoneNo,
        internshipstartdate: formatDate(formData.internshipstartdate),
        internshipenddate: formatDate(formData.internshipenddate),
        batch: parseInt(fullStudentData.batch, 10) || 0,
        startYear: parseInt(fullStudentData.startYear, 10) || 2000,
        endYear: parseInt(fullStudentData.endYear, 10) || 2001,
        courseName: fullStudentData.courseName || "",
        skills:
          fullStudentData.skills.length > 0
            ? fullStudentData.skills
            : ["Unknown"],
        resume: fullStudentData.resume || "N/A",
        hrRound: fullStudentData.hrRound || "",
        techRound: fullStudentData.hrRound || "",
        alignedInternship: fullStudentData.alignedInternship || "",
        companyName: fullStudentData.companyName || "",
        domain: fullStudentData.domain || "",
        hrContact: fullStudentData.hrContact || "",
      };

      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/students`,
        finalSubmissionData,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      setFormData({
        name: "",
        email: "",
        phoneNo: "",
        internshipstartdate: null,
        internshipenddate: null,
        startYear: "",
        endYear: "",
      });
      setFormErrors({});
      toast.success("Student onboarded successfully!");
      setIsAdding(false);
      setCurrentPage(1);
      await fetchStudents();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to onboard student.";
      toast.error(errorMessage);
    }
  };

  const handleEdit = (student) => {
    if (!userPermissions.includes("StudentOnboard:Update")) {
      toast.error("You do not have permission to edit students.");
      return;
    }
    setEditStudentId(student._id);
    setFormData({
      name: student.name || "",
      email: student.email || "",
      phoneNo: student.phoneNo || "",
      internshipstartdate: parseDateString(student.internshipstartdate),
      internshipenddate: parseDateString(student.internshipenddate),
      startYear: student.startYear ? student.startYear.toString() : "",
      endYear: student.endYear ? student.endYear.toString() : "",
    });
    setFormErrors({});
    setIsEditing(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      startYear: parseInt(formData.startYear, 10),
      endYear: parseInt(formData.endYear, 10),
    };

    if (!(await validateForm(submissionData, true))) {
      toast.error("Please fix the form errors.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const updateData = {
        name: formData.name,
        email: formData.email,
        phoneNo: formData.phoneNo,
        internshipstartdate: formatDate(formData.internshipstartdate),
        internshipenddate: formatDate(formData.internshipenddate),
        startYear: parseInt(formData.startYear, 10),
        endYear: parseInt(formData.endYear, 10),
      };

      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/students/${editStudentId}`,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      setFormData({
        name: "",
        email: "",
        phoneNo: "",
        internshipstartdate: null,
        internshipenddate: null,
        startYear: "",
        endYear: "",
      });
      setFormErrors({});
      setIsEditing(false);
      setEditStudentId(null);
      setCurrentPage(1);
      toast.success("Student updated successfully!");
      await fetchStudents();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update student.";
      toast.error(errorMessage);
    }
  };

  const handleDelete = (studentId) => {
    if (!userPermissions.includes("StudentOnboard:Delete")) {
      toast.error("You do not have permission to delete students.");
      return;
    }
    if (!/^[0-9a-fA-F]{24}$/.test(studentId)) {
      toast.error("Invalid student ID format.");
      return;
    }
    setDeleteStudentId(studentId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/students/${deleteStudentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );
      toast.success("Student deleted successfully!");
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
      setCurrentPage(1);
      await fetchStudents();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to delete student.";
      toast.error(errorMessage);
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setDeleteStudentId(null);
  };

  const handleBulkDelete = async () => {
    if (!userPermissions.includes("StudentOnboard:Delete")) {
      toast.error("You do not have permission to delete students.");
      return;
    }
    if (selectedRows.length === 0) {
      toast.error("Please select at least one student to delete.");
      return;
    }
    setShowBulkDeleteDialog(true);
  };

  const confirmBulkDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      const deletePromises = selectedRows.map((studentId) => {
        if (!/^[0-9a-fA-F]{24}$/.test(studentId)) {
          throw new Error(`Invalid student ID format: ${studentId}`);
        }
        return axios.delete(`${import.meta.env.VITE_API_BASE_URL}/students/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        });
      });
      await Promise.all(deletePromises);
      toast.success(`Successfully deleted ${selectedRows.length} student(s)!`);
      setSelectedRows([]);
      setShowDeleteMode(false);
      setShowBulkDeleteDialog(false);
      setCurrentPage(1);
      await fetchStudents();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to delete selected students.";
      toast.error(errorMessage);
      setShowBulkDeleteDialog(false);
    }
  };

  const cancelBulkDelete = () => {
    setShowBulkDeleteDialog(false);
  };

  const handleToggleDeleteMode = () => {
    if (!userPermissions.includes("StudentOnboard:Delete")) {
      toast.error("You do not have permission to delete students.");
      return;
    }
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  const handleRowSelect = (studentId) => {
    if (!/^[0-9a-fA-F]{24}$/.test(studentId)) {
      toast.error("Invalid student ID format.");
      return;
    }
    setSelectedRows((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    const displayedStudents = getPaginatedStudents();
    if (selectedRows.length === displayedStudents.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(displayedStudents.map((student) => student._id));
    }
  };

  const handleCompleteClick = async (studentId, index, student) => {
    if (!userPermissions.includes("StudentOnboard:Update")) {
      toast.error("You do not have permission to mark internships as complete.");
      return;
    }
    try {
      if (!/^[0-9a-fA-F]{24}$/.test(studentId)) {
        throw new Error("Invalid student ID format.");
      }
      if (student.isCompleted) {
        toast.warn("Student already marked as complete.");
        return;
      }

      const internshipEndDate = student.internshipenddate;
      console.log(
        `Marking complete for student ID: ${studentId} with end date: ${internshipEndDate}`
      );

      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/students/complete/${studentId}`,
        { internshipCompletionDate: internshipEndDate },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      setCompletedRows((prev) => new Set([...prev, studentId]));
      await fetchStudents();
      toast.success("Data added in performance!");
    } catch (error) {
      console.error("Error in handleCompleteClick:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(
        error.response?.data?.message || "Failed to mark internship as complete."
      );
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setIsEditing(false);
    setEditStudentId(null);
    setFormData({
      name: "",
      email: "",
      phoneNo: "",
      internshipstartdate: null,
      internshipenddate: null,
      startYear: "",
      endYear: "",
    });
    setFormErrors({});
    setNameOptions([]);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStartDate(null);
    setEndDate(null);
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchUserPermissions();
  }, []);

  useEffect(() => {
    if (userPermissions.includes("StudentOnboard:View") && !isLoadingPermissions) {
      fetchStudents();
    }
  }, [userPermissions, isLoadingPermissions]);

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

  const getPaginatedStudents = () => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return filteredStudents.slice(startIndex, endIndex);
  };

  if (isLoadingPermissions) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-primary-600">Loading permissions...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 p-2 bg-transparent overflow-auto relative">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      {isAdding || isEditing ? (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="space-y-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      onClick={() => navigate("/dashboard")}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Award className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      onClick={() => {
                        setIsAdding(false);
                        setIsEditing(false);
                      }}
                      className="cursor-pointer"
                    >
                      Student Onboarding
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      {isEditing ? "Edit Student" : "Onboard New Student"}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                {isEditing ? "Edit Student" : "Onboard New Student"}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
              <form
                onSubmit={isEditing ? handleEditSubmit : handleSubmit}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label
                      htmlFor="name"
                      className="text-right font-medium text-primary-700"
                    >
                      Name
                    </label>
                    <div className="col-span-3">
                      <Input
                        id="name"
                        placeholder="Name"
                        name="name"
                        value={formData.name}
                        onChange={handleNameChange}
                        className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${
                          formErrors.name ? "border-red-500" : ""
                        }`}
                        required
                        readOnly={isEditing}
                      />
                      {formErrors.name && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
                      )}
                      {nameOptions.length > 0 && !isEditing && (
                        <Select onValueChange={handleNameSelect}>
                          <SelectTrigger className="w-full mt-1 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm">
                            <SelectValue placeholder="Select a name" />
                          </SelectTrigger>
                          <SelectContent className="bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
                            {nameOptions.map((name) => (
                              <SelectItem
                                key={name}
                                value={name}
                                className="hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart"
                              >
                                {name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label
                      htmlFor="email"
                      className="text-right font-medium text-primary-700"
                    >
                      Email ID
                    </label>
                    <div className="col-span-3">
                      <Input
                        id="email"
                        placeholder="Email ID"
                        name="email"
                        value={formData.email || ""}
                        onChange={handleInputChange}
                        className={`col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${
                          formErrors.email ? "border-red-500" : ""
                        }`}
                        required
                        readOnly={!isEditing}
                      />
                      {formErrors.email && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label
                      htmlFor="phoneNo"
                      className="text-right font-medium text-primary-700"
                    >
                      Phone Number
                    </label>
                    <div className="col-span-3">
                      <Input
                        id="phoneNo"
                        placeholder="Phone Number"
                        name="phoneNo"
                        value={formData.phoneNo || ""}
                        onChange={handleInputChange}
                        className={`col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${
                          formErrors.phoneNo ? "border-red-500" : ""
                        }`}
                        required
                        readOnly={!isEditing}
                      />
                      {formErrors.phoneNo && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.phoneNo}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label className="text-right font-medium text-primary-700">
                      Internship Start Date
                    </label>
                    <div className="col-span-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm justify-start text-left font-normal",
                              !formData.internshipstartdate && "text-primary-600/50",
                              formErrors.internshipstartdate && "border-red-500"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4 text-primary-600" />
                            {formData.internshipstartdate ? (
                              format(formData.internshipstartdate, "PPP")
                            ) : (
                              <span>Internship Start Date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
                          <Calendar
                            mode="single"
                            selected={formData.internshipstartdate}
                            onSelect={(newValue) => {
                              setFormData((prev) => ({
                                ...prev,
                                internshipstartdate: newValue,
                              }));
                              setFormErrors((prev) => ({
                                ...prev,
                                internshipstartdate: "",
                              }));
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {formErrors.internshipstartdate && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.internshipstartdate}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label className="text-right font-medium text-primary-700">
                      Internship End Date
                    </label>
                    <div className="col-span-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm justify-start text-left font-normal",
                              !formData.internshipenddate && "text-primary-600/50",
                              formErrors.internshipenddate && "border-red-500"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4 text-primary-600" />
                            {formData.internshipenddate ? (
                              format(formData.internshipenddate, "PPP")
                            ) : (
                              <span>Internship End Date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
                          <Calendar
                            mode="single"
                            selected={formData.internshipenddate}
                            onSelect={(newValue) => {
                              setFormData((prev) => ({
                                ...prev,
                                internshipenddate: newValue,
                              }));
                              setFormErrors((prev) => ({
                                ...prev,
                                internshipenddate: "",
                              }));
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {formErrors.internshipenddate && (
                        <p className="text-red-500 text-sm mt-1">{formErrors.internshipenddate}</p>
                      )}
                    </div>
                  </div>
                  {isEditing && (
                    <>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <label
                          htmlFor="startYear"
                          className="text-right font-medium text-primary-700"
                        >
                          Start Year
                        </label>
                        <div className="col-span-3">
                          <Input
                            id="startYear"
                            placeholder="Start Year"
                            name="startYear"
                            value={formData.startYear}
                            onChange={handleInputChange}
                            className={`col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${
                              formErrors.startYear ? "border-red-500" : ""
                            }`}
                            required
                          />
                          {formErrors.startYear && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.startYear}</p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <label
                          htmlFor="endYear"
                          className="text-right font-medium text-primary-700"
                        >
                          End Year
                        </label>
                        <div className="col-span-3">
                          <Input
                            id="endYear"
                            placeholder="End Year"
                            name="endYear"
                            value={formData.endYear}
                            onChange={handleInputChange}
                            className={`col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${
                              formErrors.endYear ? "border-red-500" : ""
                            }`}
                            required
                          />
                          {formErrors.endYear && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.endYear}</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="btn-primary rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    {isEditing ? "Save Changes" : "Submit"}
                  </Button>
                </div>
              </form>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="space-y-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      onClick={() => navigate("/dashboard")}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Award className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Student Onboarding</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <div className="flex justify-between items-center">
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Student Onboarding
                </CardTitle>
                <div className="flex gap-2">
                  {userPermissions.includes("StudentOnboard:Create") && (
                    <Button
                      onClick={() => setIsAdding(true)}
                      className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                    >
                      Create Onboard
                    </Button>
                  )}
                  <Button
                    className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                    onClick={handleExportToExcel}
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                  {userPermissions.includes("StudentOnboard:View") && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md">
                        <div className="p-4">
                          <h4 className="font-medium text-primary-900 mb-4">
                            Toggle Columns
                          </h4>
                          <div className="space-y-2">
                            <Button
                              variant="ghost"
                              className="w-full text-left justify-start text-primary-700 hover:bg-primary-50/80"
                              onClick={handleSelectAllColumns}
                            >
                              Select All
                            </Button>
                            <hr className="border-primary-200/50 my-2" />
                            {optionalColumns.map((column) => (
                              <div
                                key={column.key}
                                className="flex items-center gap-2"
                              >
                                <Checkbox
                                  id={column.key}
                                  checked={visibleColumns[column.key]}
                                  onCheckedChange={() =>
                                    handleColumnToggle(column.key)
                                  }
                                  className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                />
                                <label
                                  htmlFor={column.key}
                                  className="text-primary-700"
                                >
                                  {column.label}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                  {userPermissions.includes("StudentOnboard:Delete") && (
                    <Button
                      onClick={handleToggleDeleteMode}
                      className={`bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                        showDeleteMode
                          ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground"
                          : ""
                      }`}
                    >
                      {showDeleteMode ? "Cancel Delete" : "Delete"}
                    </Button>
                  )}
                  {showDeleteMode && userPermissions.includes("StudentOnboard:Delete") && (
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
                <div className="overflow-x-auto">
                  <Table
                    className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md w-full table-auto"
                    ref={tableRef}
                    onScroll={handleScroll}
                  >
                    <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                      <TableRow className="border-b border-primary-200/50">
                        {showDeleteMode && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 w-[50px]">
                            <Checkbox
                              checked={
                                selectedRows.length === getPaginatedStudents().length &&
                                getPaginatedStudents().length > 0
                              }
                              onCheckedChange={handleSelectAll}
                              className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                            />
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[120px]">
                          <div className="flex items-center gap-2">
                            Name
                            {showScrollUp && (
                              <ArrowUp className="h-4 w-4 text-primary-600" />
                            )}
                            {showScrollDown && (
                              <ArrowDown className="h-4 w-4 text-primary-600" />
                            )}
                          </div>
                        </TableHead>
                        {visibleColumns.batch && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[80px]">
                            Batch
                          </TableHead>
                        )}
                        {visibleColumns.courseName && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[120px]">
                            Course
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[120px]">
                          Internship
                        </TableHead>
                        {visibleColumns.internshipstartdate && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[120px]">
                            Internship Start Date
                          </TableHead>
                        )}
                        {visibleColumns.internshipCompletion && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[120px]">
                            Internship Completion
                          </TableHead>
                        )}
                        {visibleColumns.companyName && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[100px]">
                            Company
                          </TableHead>
                        )}
                        {visibleColumns.skills && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[100px]">
                            Skills
                          </TableHead>
                        )}
                        {visibleColumns.hrRound && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[80px]">
                            HR Round
                          </TableHead>
                        )}
                        {visibleColumns.techRound && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[80px]">
                            Tech Round
                          </TableHead>
                        )}
                        {visibleColumns.resume && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[80px]">
                            Resume
                          </TableHead>
                        )}
                        {visibleColumns.hrContact && (
                          <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[100px]">
                            HR Contact
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[150px]">
                          Email ID
                        </TableHead>
                        <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[120px]">
                          Phone Number
                        </TableHead>
                        <TableHead className="p-4 text-left text-base font-bold text-primary-900 min-w-[80px]">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getPaginatedStudents().map((student, index) => (
                        <TableRow
                          key={student._id || index}
                          className={`border-b border-primary-200/50 hover:bg-primary-50/50 transition-all duration-300 ease-in-out-quart ${
                            index % 2 === 0 ? "bg-white/90" : "bg-primary-25/90"
                          } backdrop-blur-sm transform hover:scale-[1.01] hover:shadow-md`}
                        >
                          {showDeleteMode && (
                            <TableCell className="p-4 text-left">
                              <Checkbox
                                checked={selectedRows.includes(student._id)}
                                onCheckedChange={() =>
                                  handleRowSelect(student._id)
                                }
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableCell>
                          )}
                          <TableCell className="p-4 text-left font-medium text-primary-900 text-ellipsis overflow-hidden whitespace-nowrap max-w-[150px]">
                            {student.name || "N/A"}
                          </TableCell>
                          {visibleColumns.batch && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.batch || "-"}
                            </TableCell>
                          )}
                          {visibleColumns.courseName && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                              {student.courseName || "N/A"}
                            </TableCell>
                          )}
                          <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                            {student.alignedInternship || "N/A"}
                          </TableCell>
                          {visibleColumns.internshipstartdate && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                              {student.internshipstartdate || ""}
                            </TableCell>
                          )}
                          {visibleColumns.internshipCompletion && (
                            <TableCell className="p-4 text-left text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                              {student.isCompleted ? (
                                <span className="text-red-600">
                                  {formatDateToDDMMYYYY(parseDateString(student.internshipCompletionDate)) || "N/A"}
                                </span>
                              ) : (
                                userPermissions.includes("StudentOnboard:Update") ? (
                                  <Button
                                    onClick={() =>
                                      handleCompleteClick(student._id, index, student)
                                    }
                                    disabled={student.isCompleted}
                                    className="px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm flex flex-col items-center gap-0"
                                  >
                                    <span>Complete</span>
                                    <span className="text-sm">
                                      {student.internshipenddate || "N/A"}
                                    </span>
                                  </Button>
                                ) : (
                                  <span className="text-primary-800">
                                    Not Completed
                                  </span>
                                )
                              )}
                            </TableCell>
                          )}
                          {visibleColumns.companyName && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">
                              {student.companyName || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.skills && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">
                              {Array.isArray(student.skills)
                                ? student.skills.join(", ")
                                : student.skills || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.hrRound && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.hrRound || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.techRound && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.techRound || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.resume && (
                            <TableCell className="p-4 text-left text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.resume ? (
                                <a
                                  href={sanitizeInput(
                                    `${import.meta.env.VITE_API_BASE_URL}/${student.resume}`
                                  )}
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
                          )}
                          {visibleColumns.hrContact && (
                            <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">
                              {student.hrContact || "N/A"}
                            </TableCell>
                          )}
                          <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[150px]">
                            {student.email || "N/A"}
                          </TableCell>
                          <TableCell className="p-4 text-left text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                            {student.phoneNo || "N/A"}
                          </TableCell>
                          <TableCell className="p-4 text-left">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  className="hover:bg-primary-50/50 focus:bg-primary-50/50 rounded-full p-2 backdrop-blur-sm transform hover:scale-110 transition-all duration-300 ease-in-out-quart"
                                >
                                  <MoreHorizontal
                                    className="h-4 w-4 text-primary-600"
                                    strokeWidth={2}
                                  />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="bg-white/90 border-primary-100/50 rounded-xl shadow-xl p-2 backdrop-blur-md">
                                {userPermissions.includes("StudentOnboard:Update") && (
                                  <DropdownMenuItem
                                    className="flex items-center gap-2 p-2 hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform"
                                    onClick={() => handleEdit(student)}
                                  >
                                    <Edit className="h-4 w-4 text-primary-600" />
                                    Edit
                                  </DropdownMenuItem>
                                )}
                                {userPermissions.includes("StudentOnboard:Delete") && (
                                  <DropdownMenuItem
                                    className="flex items-center gap-2 p-2 hover:bg-destructive/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform"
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
                <Pagination
                  totalItems={filteredStudents.length}
                  onPageChange={setCurrentPage}
                  onRowsPerPageChange={setRowsPerPage}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px] bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle className="text-primary-900">
              Confirm Deletion
            </DialogTitle>
            <DialogDescription className="text-primary-600">
              Are you sure you want to delete this student? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={cancelDelete}
              className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
      >
        <DialogContent className="sm:max-w-[425px] bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle className="text-primary-900">
              Confirm Bulk Deletion
            </DialogTitle>
            <DialogDescription className="text-primary-600">
              Are you sure you want to delete {selectedRows.length} student(s)?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={cancelBulkDelete}
              className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105"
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
};

export default StudentOnboard;