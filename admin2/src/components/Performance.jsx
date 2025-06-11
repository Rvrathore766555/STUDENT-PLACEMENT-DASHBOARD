import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MoreVertical, Trash2, ArrowUp, ArrowDown, Pencil, ArrowUpDown, Award } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";

const editFormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  performance: z.enum(["Average", "Good", "Excellent"], { message: "Performance rating is required" }).optional(),
  projectsDone: z.number().min(0).max(50, { message: "Projects done must be between 0 and 50" }).optional(),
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
  const [view, setView] = useState("table");
  const [formMode, setFormMode] = useState("create");
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [isRemarkSortedAsc, setIsRemarkSortedAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1); // Pagination state
  const rowsPerPage = 5; // Number of rows per page
  const tableRef = useRef(null);

  const editForm = useForm({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      name: "",
      performance: "",
      projectsDone: "",
    },
  });

  const fetchStudents = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/performance", {
        timeout: 10000,
      });
      let data = response.data.data || [];
      data = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setStudents(isRemarkSortedAsc ? data : [...data].reverse());
      setCurrentPage(1); // Reset to first page when data changes
    } catch (error) {
      console.error("Error fetching students:", error.message, error.stack);
      toast.error("Failed to fetch students data.");
    }
  };

  const fetchNameSuggestions = async (query) => {
    if (!query) {
      setNameSuggestions([]);
      return;
    }
    try {
      const response = await axios.get(`http://localhost:5000/api/performance?name=${encodeURIComponent(query)}`, {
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

  const fetchStudentDetails = async (selectedName) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/performance?name=${encodeURIComponent(selectedName)}`, {
        timeout: 5000,
      });
      const student = response.data.data.find((item) => item.name === selectedName);
      if (student) {
        setSelectedStudentId(student._id);
        editForm.setValue("name", student.name || "");
        editForm.setValue("performance", student.performance || "");
        editForm.setValue("projectsDone", student.projectsDone !== undefined ? student.projectsDone : "");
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

  useEffect(() => {
    if (view === "table") {
      fetchStudents();
    }
  }, [view, isRemarkSortedAsc]);

  const handleScroll = () => {
    if (tableRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = tableRef.current;
      setShowScrollUp(scrollTop > 50);
      setShowScrollDown(scrollTop + clientHeight < scrollHeight - 50);
    }
  };

  const handleRowSelect = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const visibleStudents = students.slice(startIndex, endIndex);
    const visibleStudentIds = visibleStudents.map((student) => student._id);
    const allSelected = visibleStudentIds.every((id) => selectedRows.includes(id));
    setSelectedRows(allSelected ? selectedRows.filter((id) => !visibleStudentIds.includes(id)) : [...selectedRows, ...visibleStudentIds.filter((id) => !selectedRows.includes(id))]);
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) {
      toast.error("Please select at least one student to delete.");
      return;
    }
    setShowBulkDeleteDialog(true);
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(
        selectedRows.map((id) => axios.delete(`http://localhost:5000/api/performance/${id}`))
      );
      await fetchStudents();
      setSelectedRows([]);
      setShowDeleteMode(false);
      setShowBulkDeleteDialog(false);
      toast.success(`Successfully deleted ${selectedRows.length} student(s)!`);
    } catch (error) {
      console.error("Error deleting bulk students:", error.message, error.stack);
      toast.error("Failed to delete selected students.");
      setShowBulkDeleteDialog(false);
    }
  };

  const cancelBulkDelete = () => {
    setShowBulkDeleteDialog(false);
  };

  const handleDelete = (studentId) => {
    setDeleteStudentId(studentId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/performance/${deleteStudentId}`);
      await fetchStudents();
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
      toast.success("Student deleted successfully!");
    } catch (error) {
      console.error("Error deleting student:", error.message, error.stack);
      toast.error("Failed to delete student.");
      setShowDeleteDialog(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setDeleteStudentId(null);
  };

  const handleEdit = (student) => {
    setSelectedStudentId(student._id);
    editForm.reset({
      name: student.name || "",
      performance: student.performance || "",
      projectsDone: student.projectsDone !== undefined ? student.projectsDone : "",
    });
    setNameSuggestions([]);
    setFormMode("edit");
    setView("form");
  };

  const handleCreatePerformance = () => {
    editForm.reset({
      name: "",
      performance: "",
      projectsDone: "",
    });
    setSelectedStudentId(null);
    setNameSuggestions([]);
    setFormMode("create");
    setView("form");
  };

  const handleEditSubmit = async (values) => {
    try {
      let response;
      if (selectedStudentId) {
        response = await axios.put(`http://localhost:5000/api/performance/${selectedStudentId}`, {
          performance: values.performance || undefined,
          projectsDone: values.projectsDone !== undefined ? values.projectsDone : undefined,
        });
      } else {
        const student = students.find((s) => s.name === values.name);
        if (!student) {
          toast.error("Selected student not found in database.");
          return;
        }
        response = await axios.post(`http://localhost:5000/api/performance`, {
          name: student.name,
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
          performance: values.performance || undefined,
          projectsDone: values.projectsDone !== undefined ? values.projectsDone : undefined,
        });
      }
      if (response.data.success) {
        setView("table");
        setSelectedStudentId(null);
        setNameSuggestions([]);
        toast.success(selectedStudentId ? "Student performance updated successfully!" : "Student performance created successfully!");
      } else {
        toast.error(response.data.error || "Failed to process student performance.");
      }
    } catch (error) {
      console.error("Error processing student performance:", error.message, error.stack);
      toast.error("Failed to process student performance.");
    }
  };

  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  const handleNameChange = (value) => {
    editForm.setValue("name", value);
    fetchNameSuggestions(value);
  };

  const handleNameSelect = (name) => {
    editForm.setValue("name", name);
    setNameSuggestions([]);
    fetchStudentDetails(name);
  };

  const handleRemarkSort = () => {
    setIsRemarkSortedAsc((prev) => !prev);
    setCurrentPage(1); // Reset to first page when sorting
  };

  const isEditFieldsEnabled = !!editForm.watch("name");

  const handleCancel = () => {
    setView("table");
    setNameSuggestions([]);
    editForm.reset();
    setSelectedStudentId(null);
  };

  // Pagination logic
  const totalPages = Math.ceil(students.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedStudents = students.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSelectedRows([]); // Clear selected rows when changing pages
    if (tableRef.current) {
      tableRef.current.scrollTop = 0; // Scroll to top of table
    }
  };

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <style>
        {`
          input[type="range"] {
            -webkit-appearance: none;
            width: 100%;
            height: 6px;
            background: #e5e7eb;
            border-radius: 9999px;
            outline: none;
            cursor: pointer;
            position: relative;
            margin: 8px 0;
          }
          input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 14px;
            height: 14px;
            background: #3b82f6;
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.3s ease;
            position: relative;
            top: -4px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
          input[type="range"]::-moz-range-thumb {
            width: 14px;
            height: 14px;
            background: #3b82f6;
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.3s ease;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          input[type="range"]::-webkit-slider-runnable-track {
            height: 6px;
            border-radius: 9999px;
            background: linear-gradient(
              to right,
              #3b82f6 calc((var(--value) / 50) * 100%),
              #e5e7eb calc((var(--value) / 50) * 100%)
            );
          }
          input[type="range"]::-moz-range-track {
            height: 6px;
            border-radius: 9999px;
            background: #e5e7eb;
          }
          input[type="range"]::-moz-range-progress {
            height: 6px;
            border-radius: 9999px;
            background: #3b82f6;
          }
          input[type="range"]:hover::-webkit-slider-thumb {
            background: #2563eb;
          }
          input[type="range"]:hover::-moz-range-thumb {
            background: #2563eb;
          }
          input[type="range"]:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
          input[type="range"]::-webkit-slider-thumb {
            margin-top: 0;
          }
          .sort-arrow {
            transition: transform 0.3s ease;
          }
          .sort-arrow.asc {
            transform: rotate(0deg);
          }
          .sort-arrow.desc {
            transform: rotate(180deg);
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
                    <BreadcrumbLink
                      onClick={() => {
                        setView("table");
                        setSelectedStudentId(null);
                        setNameSuggestions([]);
                      }}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Award className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink className="cursor-pointer">
                      Internship
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      Performance
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <div className="flex justify-between items-center">
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Student Performance
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreatePerformance}
                    className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    <Pencil className="h-4 w-4" />
                    Create Performance
                  </Button>
                  <Button
                    onClick={handleToggleDeleteMode}
                    className={`bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                      showDeleteMode ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground" : ""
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
                  <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md w-full table-auto shadow-[0_2px_8px_0_rgba(0,0,0,0.05)]">
                    <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                      <TableRow className="border-b border-primary-200/50">
                        {showDeleteMode && (
                          <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[50px]">
                            <Checkbox
                              checked={
                                paginatedStudents.length > 0 &&
                                paginatedStudents.every((student) => selectedRows.includes(student._id))
                              }
                              onCheckedChange={handleSelectAll}
                              className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                            />
                          </TableHead>
                        )}
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                          <div className="flex items-center justify-center">
                            Name
                            {showScrollUp && <ArrowUp className="ml-2 h-4 w-4 text-primary-600" />}
                            {showScrollDown && <ArrowDown className="ml-2 h-4 w-4 text-primary-600" />}
                          </div>
                        </TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Phone Number</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[150px]">Email</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Start Date</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Completion Date</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Course</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Internship</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">HR Round</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">Tech Round</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">Skills</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Performance Rating</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">Projects Done</TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px] cursor-pointer" onClick={handleRemarkSort}>
                          <div className="flex items-center justify-center">
                            Remark
                            <ArrowUpDown className={`ml-2 h-4 w-4 text-primary-600 sort-arrow ${isRemarkSortedAsc ? 'asc' : 'desc'}`} />
                          </div>
                        </TableHead>
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[80px]">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody ref={tableRef} onScroll={handleScroll}>
                      {paginatedStudents.map((student, index) => (
                        <TableRow
                          key={student._id}
                          className={`border-b border-primary-200/50 hover:bg-primary-50/50 transition-all duration-300 ease-in-out-quart ${
                            index % 2 === 0 ? "bg-white/90" : "bg-primary-25/90"
                          } backdrop-blur-sm transform hover:scale-[1.01] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.05),0_2px_8px_0_rgba(0,0,0,0.03)]`}
                        >
                          {showDeleteMode && (
                            <TableCell className="p-4">
                              <Checkbox
                                checked={selectedRows.includes(student._id)}
                                onCheckedChange={() => handleRowSelect(student._id)}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableCell>
                          )}
                          <TableCell className="p-4 font-medium text-primary-900 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.name || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.phoneNo || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[150px]">{student.email || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.internshipstartdate || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.internshipCompletionDate || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.courseName || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden max-w-[120px]">{student.alignedInternship || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-center max-w-[80px]">{student.hrRound || "N/A"}</TableCell>
                          <TableCell className="p-4 text-center max-w-[48px]">{student.techRound || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">{student.skills?.join(", ") || "N/A"}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.performance || ""}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">{student.projectsDone !== undefined ? student.projectsDone : ""}</TableCell>
                          <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.remark || "N/A"}</TableCell>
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
                                <DropdownMenuItem
                                  className="flex items-center gap-2 p-2 hover:bg-blue-100/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                  onClick={() => handleEdit(student)}
                                >
                                  <Pencil className="h-4 w-4 text-blue-600" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="flex items-center gap-2 p-2 hover:bg-destructive/10 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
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
                {/* Pagination Component */}
                {totalPages > 1 && (
                  <Pagination className="mt-6">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => handlePageChange(currentPage - 1)}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                      {[...Array(totalPages)].map((_, index) => {
                        const page = index + 1;
                        // Show first page, last page, current page, and two pages before/after current page
                        if (
                          page === 1 || // First page
                          page === totalPages || // Last page
                          page === currentPage || // Current page
                          page === currentPage - 1 || // One page before
                          page === currentPage - 2 || // Two pages before
                          page === currentPage + 1 || // One page after
                          page === currentPage + 2 // Two pages after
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
                        // Show ellipsis for skipped pages
                        if (
                          (page === currentPage - 3 && currentPage > 4) || // Before current page
                          (page === currentPage + 3 && currentPage < totalPages - 3) // After current page
                        ) {
                          return (
                            <PaginationItem key={`ellipsis-${page}`}>
                              <PaginationEllipsis />
                            </PaginationItem>
                          );
                        }
                        return null;
                      })}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => handlePageChange(currentPage + 1)}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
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
                    <BreadcrumbLink
                      onClick={() => {
                        setView("table");
                        setSelectedStudentId(null);
                        setNameSuggestions([]);
                      }}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Award className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink className="cursor-pointer">
                      Internship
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
                      <BreadcrumbPage>
                        Performance
                      </BreadcrumbPage>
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
              <Form {...editForm}>
                <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-6">
                  <FormField
                    control={editForm.control}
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
                    control={editForm.control}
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
                          <SelectContent className="bg-white rounded-lg border-primary-200/50">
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
                    control={editForm.control}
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
              className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform-hover:scale-105">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }).optional(),
  phoneNo: z.string().length(10, { message: "Phone number must be 10 digits" }).regex(/^[0-9]+$/, { message: "Phone number must contain only digits" }).optional(),
  performance: z.enum(["Average", "Good", "Excellent"], { message: "Performance rating is required" }).optional(),
  projectsDone: z.number().min(0).max(50, { message: "Projects done must be between 0 and 50" }).optional(),
  internshipstartdate: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    { message: "Start date must be in DD/MM/YYYY format" }
  ).optional(),
  internshipenddate: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    { message: "End date must be in DD/MM/YYYY format" }
  ).optional(),
  internshipCompletionDate: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    { message: "Completion date must be in DD/MM/YYYY format" }
  ).optional(),
  batch: z.number().optional(),
  courseName: z.string().optional(),
  alignedInternship: z.string().optional(),
  companyName: z.string().optional(),
  skills: z.array(z.string()).optional(),
  hrRound: z.enum(["Yes", "No"]).optional(),
  techRound: z.enum(["Yes", "No"]).optional(),
  resume: z.string().optional(),
  domain: z.string().optional(),
  hrContact: z.string().length(10, { message: "HR contact must be 10 digits" }).regex(/^[0-9]+$/, { message: "HR contact must contain only digits" }).optional(),
  startYear: z.number().min(2000).max(2030).optional(),
  endYear: z.number().min(2000).max(2030).optional(),
});

export default Performance;