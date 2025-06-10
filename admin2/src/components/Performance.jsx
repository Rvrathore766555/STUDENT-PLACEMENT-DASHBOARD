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
import { MoreVertical, Trash2, ArrowUp, ArrowDown, Check, ChevronsUpDown, Pencil } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Form validation schema for edit form
const editFormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  performance: z.enum(["Average", "Good", "Excellent"], { message: "Performance rating is required" }),
  projectsDone: z.number().min(0).max(50, { message: "Projects done must be between 0 and 50" }),
});

function Performance() {
  const [students, setStudents] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [showUpdateDropdown, setShowUpdateDropdown] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteStudentId, setDeleteStudentId] = useState(null);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const tableRef = useRef(null);

  // Initialize form for adding new students
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNo: "",
      performance: "Average",
      projectsDone: 0,
      internshipstartdate: "",
      internshipenddate: "",
      internshipCompletionDate: "",
      batch: undefined,
      courseName: "",
      alignedInternship: "",
      companyName: "",
      skills: [],
      hrRound: undefined,
      techRound: undefined,
      resume: "",
      domain: "",
      hrContact: "",
      startYear: undefined,
      endYear: undefined,
    },
  });

  // Initialize form for editing students
  const editForm = useForm({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      name: "",
      performance: "Average",
      projectsDone: 0,
    },
  });

  // Fetch students
  const fetchStudents = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/performance", {
        timeout: 10000,
      });
      const data = response.data.data || [];
      setStudents(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (error) {
      console.error("Error fetching students:", error.message, error.stack);
      toast.error("Failed to fetch students data.");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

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

  // Handle row selection
  const handleRowSelect = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedRows.length === students.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(students.map((student) => student._id));
    }
  };

  // Handle bulk delete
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
      console.log(`Deleting bulk students: ${selectedRows}`);
      await Promise.all(
        selectedRows.map((id) =>
          axios.delete(`http://localhost:5000/api/performance/${id}`)
        )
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

  // Cancel bulk deletion
  const cancelBulkDelete = () => {
    setShowBulkDeleteDialog(false);
  };

  // Handle individual delete
  const handleDelete = async (studentId) => {
    setDeleteStudentId(studentId);
    setShowDeleteDialog(true);
  };

  // Confirm single deletion
  const confirmDelete = async () => {
    try {
      console.log(`Deleting student: ${deleteStudentId}`);
      await axios.delete(`http://localhost:5000/api/performance/${deleteStudentId}`);
      await fetchStudents();
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
      toast.success("Student deleted successfully!");
    } catch (error) {
      console.error("Error deleting student:", error.message, error.stack);
      toast.error("Failed to delete student.");
      setShowDeleteDialog(false);
      setDeleteStudentId(null);
    }
  };

  // Cancel single deletion
  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setDeleteStudentId(null);
  };

  // Handle edit button click
  const handleEdit = (student) => {
    setSelectedStudentId(student._id);
    editForm.reset({
      name: student.name || "",
      performance: student.performance || "Average",
      projectsDone: student.projectsDone !== undefined ? student.projectsDone : 0,
    });
    setShowEditForm(true);
    setShowUpdateDropdown(false);
  };

  // Handle update performance button click
  const handleUpdatePerformance = () => {
    if (students.length === 0) {
      toast.error("No students available to update.");
      return;
    }
    setShowUpdateDropdown((prev) => !prev);
  };

  // Handle edit form submission
  const handleEditSubmit = async (values) => {
    try {
      const response = await axios.put(`http://localhost:5000/api/performance/${selectedStudentId}`, {
        performance: values.performance,
        projectsDone: values.projectsDone,
      });
      if (response.data.success) {
        await fetchStudents();
        setShowEditForm(false);
        setSelectedStudentId(null);
        toast.success("Student performance updated successfully!");
      } else {
        toast.error(response.data.error || "Failed to update student performance.");
      }
    } catch (error) {
      console.error("Error updating student:", error.message, error.stack);
      toast.error("Failed to update student performance.");
    }
  };

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  // Check if other fields should be enabled based on name selection
  const isEditFieldsEnabled = !!editForm.watch("name");

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <Card className="card-hover border-primary-100/50 backdrop-blur-md">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
              Student Performance
            </CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Button
                  onClick={handleUpdatePerformance}
                  className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  <Pencil className="h-4 w-4" />
                  Update Performance
                </Button>
                {showUpdateDropdown && (
                  <Popover open={showUpdateDropdown} onOpenChange={setShowUpdateDropdown}>
                    <PopoverTrigger asChild>
                      <div className="absolute top-10 left-0 w-full h-0" />
                    </PopoverTrigger>
                    <PopoverContent className="w-[200px] p-0 bg-white/90 border-primary-100/50">
                      <Command>
                        <CommandInput placeholder="Search student..." className="h-9" />
                        <CommandEmpty>No student found.</CommandEmpty>
                        <CommandGroup>
                          {students.map((student) => (
                            <CommandItem
                              key={student._id}
                              value={student.name}
                              onSelect={() => handleEdit(student)}
                            >
                              {student.name}
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  selectedStudentId === student._id ? "opacity-100" : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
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
        </CardHeader>
        <CardContent>
          {showEditForm ? (
            <div className="w-full max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-primary-900 mb-6">Edit Student Performance</h2>
              <Form {...editForm}>
                <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-6">
                  <FormField
                    control={editForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="text-primary-900">Name</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between bg-white/90 border-primary-200/50 text-primary-900",
                                  !field.value && "text-primary-500"
                                )}
                              >
                                {field.value
                                  ? students.find((student) => student.name === field.value)?.name || "Select student"
                                  : "Select student"}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0 bg-white/90 border-primary-100/50">
                            <Command>
                              <CommandInput placeholder="Search student..." className="h-9" />
                              <CommandEmpty>No student found.</CommandEmpty>
                              <CommandGroup>
                                {students.map((student) => (
                                  <CommandItem
                                    key={student._id}
                                    value={student.name}
                                    onSelect={(currentValue) => {
                                      field.onChange(currentValue);
                                      const selected = students.find((s) => s.name === currentValue);
                                      if (selected) {
                                        setSelectedStudentId(selected._id);
                                        editForm.setValue("performance", selected.performance || "Average");
                                        editForm.setValue("projectsDone", selected.projectsDone !== undefined ? selected.projectsDone : 0);
                                      }
                                    }}
                                  >
                                    {student.name}
                                    <Check
                                      className={cn(
                                        "ml-auto h-4 w-4",
                                        field.value === student.name ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </Command>
                          </PopoverContent>
                        </Popover>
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
                            <SelectTrigger className="bg-white/90 border-primary-200/50 text-primary-900">
                              <SelectValue placeholder="Select performance" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white/90 border-primary-100/50">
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
                              value={field.value}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              disabled={!isEditFieldsEnabled}
                              className="w-full h-2 bg-primary-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                            />
                            <span className="text-primary-900 text-sm">{field.value}</span>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-4 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowEditForm(false);
                        setSelectedStudentId(null);
                      }}
                      className="border-primary-200/50 text-primary-900 hover:bg-primary-50/50"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                    >
                      Save
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          ) : students.length === 0 ? (
            <p className="text-center text-primary-600 font-medium bg-white/90 p-4 rounded-lg animate-in slide-in-from-top backdrop-blur-sm">
              No data available
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md w-full table-auto shadow-[0_2px_8px_0_rgba(0,0,0,0.05)]">
                <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                  <TableRow className="border-b border-primary-200/50">
                    {showDeleteMode && (
                      <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[50px]">
                        <Checkbox
                          checked={selectedRows.length === students.length}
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
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Phone Number</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[150px]">Email</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Start Date</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">End Date</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Completion Date</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Course</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Internship</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">HR Round</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">Tech Round</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">Skills</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">Performance Rating</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">Projects Done</TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[80px]">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student, index) => (
                    <TableRow
                      key={student._id}
                      className={`border-b border-primary-200/50 hover:bg-primary-50/50 transition-all duration-300 ease-in-out-quart ${index % 2 === 0 ? 'bg-white/90' : 'bg-primary-25/90'} backdrop-blur-sm transform hover:scale-[1.01] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.05),0_2px_8px_0_rgba(0,0,0,0.03)]`}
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
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.internshipenddate || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.internshipCompletionDate || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.courseName || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.alignedInternship || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">{student.hrRound || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[80px]">{student.techRound || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">{student.skills?.join(", ") || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[120px]">{student.performance || "N/A"}</TableCell>
                      <TableCell className="p-4 text-primary-800 text-ellipsis overflow-hidden whitespace-nowrap max-w-[100px]">{student.projectsDone !== undefined ? student.projectsDone : "N/A"}</TableCell>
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
          )}
        </CardContent>
      </Card>
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px] bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md">
          <DialogHeader>
            <DialogTitle className="text-primary-900">Confirm Deletion</DialogTitle>
            <DialogDescription className="text-primary-700">
              Are you sure you want to delete this student? This action cannot be undone.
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
      <Dialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <DialogContent className="sm:max-w-[425px] bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md">
          <DialogHeader>
            <DialogTitle className="text-primary-900">Confirm Bulk Deletion</DialogTitle>
            <DialogDescription className="text-primary-700">
              Are you sure you want to delete {selectedRows.length} student(s)? This action cannot be undone.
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
}

// Original form validation schema
const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }).optional(),
  phoneNo: z.string().length(10, { message: "Phone number must be 10 digits" }).regex(/^[0-9]+$/, "Phone number must contain only digits").optional(),
  performance: z.enum(["Average", "Good", "Excellent"], { message: "Performance rating is required" }),
  projectsDone: z.number().min(0).max(50, { message: "Projects done must be between 0 and 50" }),
  internshipstartdate: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    "Start date must be in DD/MM/YYYY format"
  ).optional(),
  internshipenddate: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    "End date must be in DD/MM/YYYY format"
  ).optional(),
  internshipCompletionDate: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    "Completion date must be in DD/MM/YYYY format"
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
  hrContact: z.string().length(10, { message: "HR contact must be 10 digits" }).regex(/^[0-9]+$/, "HR contact must contain only digits").optional(),
  startYear: z.number().min(2000).max(2030).optional(),
  endYear: z.number().min(2000).max(2030).optional(),
});

export default Performance;