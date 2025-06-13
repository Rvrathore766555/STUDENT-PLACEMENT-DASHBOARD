import React, { useState, useEffect } from "react";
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
import * as yup from "yup";

function StudentDetails({ internships, fetchInternships, setIsInternshipMenuOpen, isLoading, error }) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [internshipToDelete, setInternshipToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [toastState, setToastState] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [isAddingDetails, setIsAddingDetails] = useState(false);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [visibleColumns, setVisibleColumns] = useState({
    batch: true,
    courseName: true,
    companyName: true,
    skills: true,
    hrRound: true,
    techRound: true,
    resume: true,
    startYear: true,
    endYear: true,
    domain: true,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editFormData, setEditFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});

  const API_BASE_URL = "http://localhost:5000/api/internships";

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

  const schema = yup.object().shape({
    name: yup
      .string()
      .matches(/^[A-Za-z\s]+$/, "Name can only contain letters and spaces")
      .min(3, "Name must be 3-30 characters long")
      .max(30, "Name must be 3-30 characters long")
      .required("Name is required"),
    email: yup
      .string()
      .email("Invalid email format")
      .required("Email is required"),
    phoneNo: yup
      .string()
      .matches(/^[6-9]\d{9}$/, "Phone number must be a valid 10-digit Indian number starting with 6-9")
      .required("Phone number is required"),
    batch: yup
      .number()
      .typeError("Batch year is required")
      .min(2000, "Batch year must be between 2000 and 2030")
      .max(2030, "Batch year must be between 2000 and 2030")
      .required("Batch year is required"),
    startYear: yup
      .number()
      .typeError("Start year is required")
      .min(2000, "Start year must be between 2000 and 2030")
      .max(2030, "Start year must be between 2000 and 2030")
      .required("Start year is required"),
    endYear: yup
      .number()
      .typeError("End year is required")
      .min(2000, "End year must be between 2000 and 2030")
      .max(2030, "End year must be between 2000 and 2030")
      .moreThan(yup.ref("startYear"), "End year must be after start year")
      .required("End year is required"),
    courseName: yup
      .string()
      .matches(/^[A-Za-z\s]+$/, "Course name can only contain letters and spaces")
      .min(3, "Course name must be 3-64 characters long")
      .max(64, "Course name must be 3-64 characters long")
      .required("Course name is required"),
    skills: yup
      .string()
      .required("At least one skill is required")
      .test("skills-format", "Each skill must be 1-50 characters long and contain only letters and spaces", (value) => {
        if (!value) return false;
        const skills = value.split(",").map(skill => skill.trim()).filter(skill => skill.length > 0);
        if (skills.length === 0) return false;
        return skills.every(skill => /^[A-Za-z\s]{1,50}$/.test(skill));
      }),
    hrRound: yup
      .string()
      .oneOf(["Yes", "No"], "HR Round must be Yes or No")
      .required("HR Round must be Yes or No"),
    techRound: yup
      .string()
      .oneOf(["Yes", "No"], "Technical Round must be Yes or No")
      .required("Technical Round must be Yes or No"),
    alignedInternship: yup
      .string()
      .matches(/^[A-Za-z\s]+$/, "Internship can only contain letters and spaces")
      .min(3, "Internship must be 3-64 characters long")
      .max(64, "Internship must be 3-64 characters long")
      .required("Internship is required"),
    companyName: yup
      .string()
      .matches(/^[A-Za-z\s]+$/, "Company name can only contain letters and spaces")
      .min(3, "Company name must be 3-30 characters long")
      .max(30, "Company name must be 3-30 characters long")
      .required("Company name is required"),
    domain: yup
      .string()
      .matches(/^[A-Za-z\s]+$/, "Domain can only contain letters and spaces")
      .min(3, "Domain must be 3-64 characters long")
      .max(64, "Domain must be 3-64 characters long")
      .required("Domain is required"),
    resume: yup
      .string()
      .required("Resume URL is required"),
  });

  useEffect(() => {
    console.log("Internships received in StudentDetails:", internships);
  }, [internships]);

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
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const currentPageItems = sortedInternships.slice(startIndex, endIndex);

    const allSelectedOnPage = currentPageItems.every((item) =>
      selectedRows.includes(item._id)
    );

    if (allSelectedOnPage) {
      setSelectedRows((prev) =>
        prev.filter((id) => !currentPageItems.some((item) => item._id === id))
      );
    } else {
      setSelectedRows((prev) => [
        ...prev,
        ...currentPageItems
          .filter((item) => !prev.includes(item._id))
          .map((item) => item._id),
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
    const allSelected = optionalColumns.every((col) => visibleColumns[col.key]);
    const newVisibleColumns = {};
    optionalColumns.forEach((col) => {
      newVisibleColumns[col.key] = !allSelected;
    });
    setVisibleColumns(newVisibleColumns);
  };

  const handleAddDetails = () => {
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
      techRound: internship.techRound || "",
      resume: internship.resume || "",
      email: internship.email || "",
      phoneNo: internship.phoneNo || "",
      startYear: internship.startYear || "",
      endYear: internship.endYear || "",
      domain: internship.domain || "",
    });
    setFormErrors({});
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
      setCurrentPage(1);
      showToast("Selected internships deleted successfully", "success");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to delete selected internships";
      showToast(errorMessage, "error");
    }
  };

  const validateForm = async () => {
    try {
      await schema.validate(editFormData, { abortEarly: false });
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

  const handleEditSubmit = async () => {
    if (!(await validateForm())) {
      showToast("Please fix the form errors", "error");
      return;
    }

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
          editFormData.alignedInternship || selectedInternship.alignedInternship,
        companyName: editFormData.companyName || selectedInternship.companyName,
        domain: editFormData.domain || selectedInternship.domain,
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

  const sortedInternships = [...internships].sort((a, b) => {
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
      return fieldB.toString().localeCompare(fieldA.toString());
    }
  });

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedInternships = sortedInternships.slice(startIndex, endIndex);

  return (
    <Card className="card-hover border-primary-100/50 backdrop-blur-md">
      <CardHeader>
        <div className="space-y-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="#"
                  onClick={() => setSelectedView(null)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Book className="h-4 w-4 text-primary-600" />
                  Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="#"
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
            {!isEditing && !isAddingDetails && (
              <div className="flex gap-2">
                <Button
                  className="btn-primary flex items-center gap-2"
                  onClick={handleAddDetails}
                >
                  Add Details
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
                          {optionalColumns.every(
                            (col) => visibleColumns[col.key]
                          )
                            ? "Deselect All"
                            : "Select All"}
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
                <Button
                  className="bg-destructive hover:bg-destructive-500 text-white flex items-center gap-2"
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
                  htmlFor="resume"
                  className="text-right font-medium text-primary-700"
                >
                  Resume URL
                </Label>
                <div className="col-span-3">
                  <Input
                    id="resume"
                    name="resume"
                    value={editFormData.resume}
                    onChange={handleInputChange}
                    className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.resume ? 'border-red-500' : ''}`}
                  />
                  {formErrors.resume && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.resume}</p>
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
                <div className="col-span-3">
                  <Input
                    id="phoneNo"
                    name="phoneNo"
                    value={editFormData.phoneNo}
                    onChange={handleInputChange}
                    className={`rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm ${formErrors.phoneNo ? 'border-red-500' : ''}`}
                  />
                  {formErrors.phoneNo && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.phoneNo}</p>
                  )}
                </div>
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
                              paginatedInternships.every((item) =>
                                selectedRows.includes(item._id)
                              )
                            }
                            onCheckedChange={handleSelectAll}
                            className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                          />
                        </TableHead>
                        {alwaysVisibleColumns.map((col) => (
                          <TableHead
                            key={col}
                            className="p-4 text-base font-bold text-primary-900 text-center"
                          >
                            {col === "name" ? "Name" : col === "email" ? "Email ID" : col === "phoneNo" ? "Phone Number" : "Internship"}
                          </TableHead>
                        ))}
                        {optionalColumns
                          .filter((col) => visibleColumns[col.key])
                          .map((col) => (
                            <TableHead
                              key={col.key}
                              className="p-4 text-base font-bold text-primary-900 text-center"
                            >
                              {col.label}
                            </TableHead>
                          ))}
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
                            {item.email || "N/A"}
                          </TableCell>
                          <TableCell className="p-4 text-primary-800">
                            {item.phoneNo || "N/A"}
                          </TableCell>
                          <TableCell className="p-4 text-primary-800">
                            {item.alignedInternship}
                          </TableCell>
                          {optionalColumns
                            .filter((col) => visibleColumns[col.key])
                            .map((col) => (
                              <TableCell
                                key={col.key}
                                className="p-4 text-primary-800"
                              >
                                {col.key === "skills" ? (
                                  Array.isArray(item.skills)
                                    ? item.skills.join(", ")
                                    : "N/A"
                                ) : col.key === "resume" ? (
                                  item.resume ? (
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
                                  )
                                ) : col.key === "hrRound" ||
                                  col.key === "techRound" ? (
                                  item[col.key] === "Yes" ? "Yes" : "No"
                                ) : (
                                  item[col.key] || "N/A"
                                )}
                              </TableCell>
                            ))}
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
                <Pagination
                  totalItems={sortedInternships.length}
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
    </Card>
  );
}

export default StudentDetails;