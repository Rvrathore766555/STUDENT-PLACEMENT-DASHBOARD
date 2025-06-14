import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import DOMPurify from "dompurify";
import { Input } from "@/components/ui/input";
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

// Sanitize input to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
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

  // State to manage visible columns
  const [visibleColumns, setVisibleColumns] = useState({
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

  // Core columns that are always visible
  const coreColumns = ["name", "email", "phoneNo", "alignedInternship"];

  // Optional columns for the toggle slider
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

  // Handle column visibility toggle
  const handleColumnToggle = (columnKey) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnKey]: !prev[columnKey],
    }));
  };

  // Handle Select All columns
  const handleSelectAllColumns = () => {
    setVisibleColumns((prev) =>
      Object.keys(prev).reduce(
        (acc, key) => ({
          ...acc,
          [key]: true,
        }),
        {}
      )
    );
  };

  // Handle Deselect All columns
  const handleDeselectAllColumns = () => {
    setVisibleColumns((prev) =>
      Object.keys(prev).reduce(
        (acc, key) => ({
          ...acc,
          [key]: false,
        }),
        {}
      )
    );
  };

  // Check if all columns are selected or unselected
  const areAllColumnsSelected = Object.values(visibleColumns).every(
    (value) => value
  );
  const areAllColumnsUnselected = Object.values(visibleColumns).every(
    (value) => !value
  );

  // Helper function to format date to DD/MM/YYYY
  const formatDateToDDMMYYYY = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Function to fetch name suggestions for autocomplete
  const fetchNameSuggestions = async (query) => {
    try {
      const sanitizedQuery = sanitizeInput(query);
      if (!sanitizedQuery) {
        setNameOptions([]);
        return;
      }
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(sanitizedQuery)}`,
        { timeout: 10000 }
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

  // Function to fetch student details based on selected name
  const fetchStudentDetails = async (selectedName) => {
    try {
      const sanitizedName = sanitizeInput(selectedName);
      if (!sanitizedName) {
        toast.error("Invalid name selected.");
        return;
      }
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(sanitizedName)}`,
        { timeout: 10000 }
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

  // Function to fetch full student data
  const fetchFullStudentData = async (selectedName) => {
    try {
      const sanitizedName = sanitizeInput(selectedName);
      if (!sanitizedName) {
        throw new Error("Invalid name selected.");
      }
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(sanitizedName)}`,
        { timeout: 10000 }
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

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: sanitizeInput(value) });
  };

  // Handle name input change for autocomplete
  const handleNameChange = (e) => {
    const value = e.target.value;
    const sanitizedValue = sanitizeInput(value);
    setFormData({ ...formData, name: sanitizedValue || "" });
    if (sanitizedValue && sanitizedValue.length > 0) {
      fetchNameSuggestions(sanitizedValue);
    } else {
      setNameOptions([]);
    }
  };

  // Handle name selection from autocomplete
  const handleNameSelect = (value) => {
    const sanitizedValue = sanitizeInput(value);
    setNameOptions([]);
    setFormData((prevFormData) => ({
      ...prevFormData,
      name: sanitizedValue || "",
      email: "",
      phoneNo: "",
    }));
    if (sanitizedValue) {
      fetchStudentDetails(sanitizedValue);
    }
  };

  // Format date to DD/MM/YYYY
  const formatDate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Parse date string from DD/MM/YYYY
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

  // Fetch all students
  const fetchStudents = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/students", {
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

  // Handle table scroll to show/hide arrows
  const handleScroll = () => {
    if (tableRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = tableRef.current;
      const isNearTop = scrollTop < 50;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;

      setShowScrollUp(!isNearTop);
      setShowScrollDown(!isNearBottom);
    }
  };

  // Handle form submission for onboarding
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (
        !formData.name ||
        !formData.email ||
        !formData.phoneNo ||
        !formData.internshipstartdate ||
        !formData.internshipenddate
      ) {
        return toast.error(
          "Please fill in all required fields: Name, Email, Phone, Start Date, End Date."
        );
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        return toast.error("Invalid email format.");
      }

      const phoneRegex = /^[6-9]\d{9}$/;
      if (!phoneRegex.test(formData.phoneNo)) {
        return toast.error("Phone number must be a valid 10-digit Indian number starting with 6-9.");
      }

      if (!/^[A-Za-z\s]{3,30}$/.test(formData.name)) {
        return toast.error(
          "Name must be 3-30 characters, letters and spaces only."
        );
      }

      const internshipstartdateDate = formData.internshipstartdate;
      const internshipenddateDate = formData.internshipenddate;

      if (
        !(internshipstartdateDate instanceof Date) ||
        isNaN(internshipstartdateDate)
      ) {
        return toast.error("Start Date must be a valid date.");
      }
      if (
        !(internshipenddateDate instanceof Date) ||
        isNaN(internshipenddateDate)
      ) {
        return toast.error("End Date must be a valid date.");
      }

      if (internshipenddateDate <= internshipstartdateDate) {
        return toast.error("End Date must be after Start Date.");
      }

      const internshipstartdateFormatted = formatDate(internshipstartdateDate);
      const internshipenddateFormatted = formatDate(internshipenddateDate);

      if (!internshipstartdateFormatted || !internshipenddateFormatted) {
        return toast.error("Failed to format dates correctly.");
      }

      let fullStudentData;
      try {
        fullStudentData = await fetchFullStudentData(formData.name);
      } catch (error) {
        return toast.error(
          "Failed to fetch complete student data: " + error.message
        );
      }

      const submissionData = {
        name: formData.name,
        email: formData.email,
        phoneNo: formData.phoneNo,
        internshipstartdate: internshipstartdateFormatted,
        internshipenddate: internshipenddateFormatted,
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

      const response = await axios.post(
        "http://localhost:5000/api/students",
        submissionData,
        { timeout: 10000 }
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
      toast.success("Student onboarded successfully!");
      setIsAdding(false);
      setCurrentPage(1);
      await fetchStudents();
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "Failed to onboard student.";
      toast.error(errorMessage);
    }
  };

  // Handle edit action
  const handleEdit = (student) => {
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
    setIsEditing(true);
  };

  // Handle edit form submission
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      if (
        !formData.name ||
        !formData.email ||
        !formData.phoneNo ||
        !formData.internshipstartdate ||
        !formData.internshipenddate ||
        !formData.startYear ||
        !formData.endYear
      ) {
        return toast.error(
          "Please fill in all required fields: Name, Email, Phone, Start Date, End Date, Start Year, End Year."
        );
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        return toast.error("Invalid email format.");
      }

      const phoneRegex = /^[6-9]\d{9}$/;
      if (!phoneRegex.test(formData.phoneNo)) {
        return toast.error("Phone number must be a valid 10-digit Indian number starting with 6-9.");
      }

      if (!/^[A-Za-z\s]{3,30}$/.test(formData.name)) {
        return toast.error(
          "Name must be 3-30 characters, letters and spaces only."
        );
      }

      const startYear = parseInt(formData.startYear, 10);
      const endYear = parseInt(formData.endYear, 10);
      if (isNaN(startYear) || startYear < 2000 || startYear > 2030) {
        return toast.error("Start Year must be between 2000 and 2030.");
      }
      if (isNaN(endYear) || endYear < 2000 || endYear > 2030) {
        return toast.error("End Year must be between 2000 and 2030.");
      }
      if (endYear <= startYear) {
        return toast.error("End Year must be greater than Start Year.");
      }

      const internshipstartdateDate = formData.internshipstartdate;
      const internshipenddateDate = formData.internshipenddate;

      if (
        !(internshipstartdateDate instanceof Date) ||
        isNaN(internshipstartdateDate)
      ) {
        return toast.error("Start Date must be a valid date.");
      }
      if (
        !(internshipenddateDate instanceof Date) ||
        isNaN(internshipenddateDate)
      ) {
        return toast.error("End Date must be a valid date.");
      }

      if (internshipenddateDate <= internshipstartdateDate) {
        return toast.error("End Date must be after Start Date.");
      }

      const internshipstartdateFormatted = formatDate(internshipstartdateDate);
      const internshipenddateFormatted = formatDate(internshipenddateDate);

      if (!internshipstartdateFormatted || !internshipenddateFormatted) {
        return toast.error("Failed to format dates correctly.");
      }

      const updateData = {
        name: formData.name,
        email: formData.email,
        phoneNo: formData.phoneNo,
        internshipstartdate: internshipstartdateFormatted,
        internshipenddate: internshipenddateFormatted,
        startYear,
        endYear,
      };

      await axios.patch(
        `http://localhost:5000/api/students/${editStudentId}`,
        updateData,
        { timeout: 10000 }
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
      setIsEditing(false);
      setEditStudentId(null);
      setCurrentPage(1);
      toast.success("Student updated successfully!");
      await fetchStudents();
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "Failed to update student.";
      toast.error(errorMessage);
    }
  };

  // Handle single student deletion
  const handleDelete = (studentId) => {
    if (!/^[0-9a-fA-F]{24}$/.test(studentId)) {
      toast.error("Invalid student ID format.");
      return;
    }
    setDeleteStudentId(studentId);
    setShowDeleteDialog(true);
  };

  // Confirm single deletion
  const confirmDelete = async () => {
    try {
      await axios.delete(
        `http://localhost:5000/api/students/${deleteStudentId}`,
        {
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
        error.response?.data?.error || "Failed to delete student.";
      toast.error(errorMessage);
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
    }
  };

  // Cancel single deletion
  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setDeleteStudentId(null);
  };

  // Handle bulk deletion
  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) {
      toast.error("Please select at least one student to delete.");
      return;
    }
    setShowBulkDeleteDialog(true);
  };

  // Confirm bulk deletion
  const confirmBulkDelete = async () => {
    try {
      const deletePromises = selectedRows.map((studentId) => {
        if (!/^[0-9a-fA-F]{24}$/.test(studentId)) {
          throw new Error(`Invalid student ID format: ${studentId}`);
        }
        return axios.delete(`http://localhost:5000/api/students/${studentId}`, {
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
        error.response?.data?.error || "Failed to delete selected students.";
      toast.error(errorMessage);
      setShowBulkDeleteDialog(false);
    }
  };

  // Cancel bulk deletion
  const cancelBulkDelete = () => {
    setShowBulkDeleteDialog(false);
  };

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  // Handle checkbox selection for bulk delete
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

  // Handle select all checkboxes
  const handleSelectAll = () => {
    const displayedStudents = getPaginatedStudents();
    if (selectedRows.length === displayedStudents.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(displayedStudents.map((student) => student._id));
    }
  };

  // Handle marking internship as complete
  const handleCompleteClick = async (studentId, index, student) => {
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

      const response = await axios.put(
        `http://localhost:5000/api/students/complete/${studentId}`,
        { internshipCompletionDate: internshipEndDate },
        { timeout: 10000 }
      );

      setCompletedRows((prev) => new Set([...prev, studentId]));
      await fetchStudents();
      toast.success("Data added in performance!");
    } catch (error) {
      console.error(
        "Error in handleCompleteClick:",
        error.message,
        error.stack
      );
      toast.error(
        error.response?.data?.error || "Failed to mark internship as complete."
      );
    }
  };

  // Handle cancel for add/edit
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
    setNameOptions([]);
  };

  // Fetch students on component mount
  useEffect(() => {
    fetchStudents();
  }, []);

  // Get paginated students
  const getPaginatedStudents = () => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return students.slice(startIndex, endIndex);
  };

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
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
                        className="rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                        required
                        readOnly={isEditing}
                      />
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
                    <Input
                      id="email"
                      placeholder="Email ID"
                      name="email"
                      value={formData.email || ""}
                      onChange={handleInputChange}
                      className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                      required
                      readOnly={!isEditing}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label
                      htmlFor="phoneNo"
                      className="text-right font-medium text-primary-700"
                    >
                      Phone Number
                    </label>
                    <Input
                      id="phoneNo"
                      placeholder="Phone Number"
                      name="phoneNo"
                      value={formData.phoneNo || ""}
                      onChange={handleInputChange}
                      className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                      required
                      readOnly={!isEditing}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label className="text-right font-medium text-primary-700">
                      Internship Start Date
                    </label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm justify-start text-left font-normal",
                            !formData.internshipstartdate &&
                              "text-primary-600/50"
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
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <label className="text-right font-medium text-primary-700">
                      Internship End Date
                    </label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm justify-start text-left font-normal",
                            !formData.internshipenddate && "text-primary-600/50"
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
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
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
                        <Input
                          id="startYear"
                          placeholder="Start Year"
                          name="startYear"
                          value={formData.startYear}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <label
                          htmlFor="endYear"
                          className="text-right font-medium text-primary-700"
                        >
                          End Year
                        </label>
                        <Input
                          id="endYear"
                          placeholder="End Year"
                          name="endYear"
                          value={formData.endYear}
                          onChange={handleInputChange}
                          className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                          required
                        />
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
                  <Button
                    onClick={() => setIsAdding(true)}
                    className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Create Onboard
                  </Button>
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
                          {!areAllColumnsSelected && (
                            <Button
                              variant="ghost"
                              className="w-full text-left justify-start text-primary-700 hover:bg-primary-50/80"
                              onClick={handleSelectAllColumns}
                            >
                              Select All
                            </Button>
                          )}
                          {!areAllColumnsUnselected && (
                            <Button
                              variant="ghost"
                              className="w-full text-left justify-start text-primary-700 hover:bg-primary-50/80"
                              onClick={handleDeselectAllColumns}
                            >
                              Deselect All
                            </Button>
                          )}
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
                  {showDeleteMode && (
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
            {students.length === 0 ? (
              <p className="text-center text-primary-600 font-medium bg-white/90 p-4 rounded-lg animate-in slide-in-from-top backdrop-blur-sm">
                No data available
              </p>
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
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[50px]">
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
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                          <div className="flex items-center justify-center">
                            Name
                            {showScrollUp && (
                              <ArrowUp className="ml-2 h-4 w-4 text-primary-600" />
                            )}
                            {showScrollDown && (
                              <ArrowDown className="ml-2 h-4 w-4 text-primary-600" />
                            )}
                          </div>
                        </TableHead>
                        {visibleColumns.batch && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                            Batch
                          </TableHead>
                        )}
                        {visibleColumns.courseName && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                            Course
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                          Internship
                        </TableHead>
                        {visibleColumns.internshipstartdate && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                            Internship Start Date
                          </TableHead>
                        )}
                        {visibleColumns.internshipCompletion && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                            Internship Completion
                          </TableHead>
                        )}
                        {visibleColumns.companyName && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                            Company
                          </TableHead>
                        )}
                        {visibleColumns.skills && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                            Skills
                          </TableHead>
                        )}
                        {visibleColumns.hrRound && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                            HR Round
                          </TableHead>
                        )}
                        {visibleColumns.techRound && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                            Tech Round
                          </TableHead>
                        )}
                        {visibleColumns.resume && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                            Resume
                          </TableHead>
                        )}
                        {visibleColumns.hrContact && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                            HR Contact
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[150px]">
                          Email ID
                        </TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                          Phone Number
                        </TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[80px]">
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
                            <TableCell className="p-4">
                              <Checkbox
                                checked={selectedRows.includes(student._id)}
                                onCheckedChange={() =>
                                  handleRowSelect(student._id)
                                }
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableCell>
                          )}
                          <TableCell className="p-4 font-medium text-primary-900 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                            {student.name || "N/A"}
                          </TableCell>
                          {visibleColumns.batch && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.batch || "-"}
                            </TableCell>
                          )}
                          {visibleColumns.courseName && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                              {student.courseName || "N/A"}
                            </TableCell>
                          )}
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                            {student.alignedInternship || "N/A"}
                          </TableCell>
                          {visibleColumns.internshipstartdate && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                              {student.internshipstartdate || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.internshipCompletion && (
                            <TableCell className="p-4 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                              {student.isCompleted ? (
                                <span className="text-red-600">
                                  {student.internshipenddate || "N/A"}
                                </span>
                              ) : (
                                <Button
                                  onClick={() =>
                                    handleCompleteClick(student._id, index, student)
                                  }
                                  disabled={student.isCompleted}
                                  className="px-2 py-1 bg-green-500 hover:bg-green-600 text-white rounded-full transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                                >
                                  Complete
                                </Button>
                              )}
                            </TableCell>
                          )}
                          {visibleColumns.companyName && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">
                              {student.companyName || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.skills && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">
                              {Array.isArray(student.skills)
                                ? student.skills.join(", ")
                                : student.skills || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.hrRound && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.hrRound || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.techRound && (
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.techRound || "N/A"}
                            </TableCell>
                          )}
                          {visibleColumns.resume && (
                            <TableCell className="p-4 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">
                              {student.resume ? (
                                <a
                                  href={sanitizeInput(`http://localhost:5000/${student.resume}`)}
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
                            <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">
                              {student.hrContact || "N/A"}
                            </TableCell>
                          )}
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[150px]">
                            {student.email || "N/A"}
                          </TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">
                            {student.phoneNo || "N/A"}
                          </TableCell>
                          <TableCell className="p-4">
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
                              <DropdownMenuContent className="bg-white/ border-primary-100/50 rounded-xl shadow-xl p-2 bg-white/90 backdrop-blur-md">
                                <DropdownMenuItem
                                  className="flex items-center gap-2 p-2 hover:bg-primary-secondary/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform"
                                  onClick={() => handleEdit(student)}
                                >
                                  <Edit className="h-4 w-4 text-primary-600" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="flex items-center gap-2 p-2 hover:bg-destructive/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform"
                                  onClick={() => handleDelete(student._id)}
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
                  totalItems={students.length}
                  onPageChange={setCurrentPage}
                  onRowsPerPageChange={setRowsPerPage}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px] bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md">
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
        <DialogContent className="sm-max-w-[425px] bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md">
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
              className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform"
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