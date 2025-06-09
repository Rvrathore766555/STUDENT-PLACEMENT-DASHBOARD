import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MoreVertical, Edit, Trash2, ArrowUp, ArrowDown, Check, ChevronsUpDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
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

// Form validation schema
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

function Performance() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [editStudent, setEditStudent] = useState(null);
  const [nameOptions, setNameOptions] = useState([]);
  const [openCombobox, setOpenCombobox] = useState(false);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const tableRef = useRef(null);

  // Initialize form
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

  // Fetch students
  const fetchStudents = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/performance", {
        timeout: 10000,
      });
      const data = response.data.data || [];
      setStudents(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setNameOptions([...new Set(data.map((student) => student.name))]);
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

  // Fetch student details for auto-fill
  const fetchStudentDetails = async (selectedName) => {
    try {
      console.log(`Fetching details for name: ${selectedName}`);
      const response = await axios.get(`http://localhost:5000/api/performance?name=${encodeURIComponent(selectedName)}`);
      const student = response.data.data.find((item) => item.name === selectedName);
      if (student) {
        setEditStudent(student);
        form.reset({
          name: student.name || "",
          email: student.email || "",
          phoneNo: student.phoneNo || "",
          performance: student.performance || "Average",
          projectsDone: student.projectsDone !== undefined ? student.projectsDone : 0,
          internshipstartdate: student.internshipstartdate || "",
          internshipenddate: student.internshipenddate || "",
          internshipCompletionDate: student.internshipCompletionDate || "",
          batch: student.batch || undefined,
          courseName: student.courseName || "",
          alignedInternship: student.alignedInternship || "",
          companyName: student.companyName || "",
          skills: student.skills || [],
          hrRound: student.hrRound || undefined,
          techRound: student.techRound || undefined,
          resume: student.resume || "",
          domain: student.domain || "",
          hrContact: student.hrContact || "",
          startYear: student.startYear || undefined,
          endYear: student.endYear || undefined,
        });
      } else {
        console.warn(`No matching student found for name: ${selectedName}`);
        toast.error("No matching student found.");
        setEditStudent(null);
      }
    } catch (error) {
      console.error("Error fetching student details:", error.message, error.stack);
      toast.error("Failed to fetch student details.");
    }
  };

  // Handle name change
  const handleNameChange = (value) => {
    form.setValue("name", value || "");
    const filteredOptions = students
      .map((student) => student.name)
      .filter((name) => name.toLowerCase().includes(value.toLowerCase()));
    setNameOptions([...new Set(filteredOptions)]);
  };

  // Handle name selection
  const handleNameSelect = (value) => {
    form.setValue("name", value || "");
    if (value) {
      fetchStudentDetails(value);
    } else {
      setEditStudent(null);
      form.reset({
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
      });
    }
    setOpenCombobox(false);
  };

  // Handle form submission
  const onSubmit = async (data) => {
    if (!editStudent?._id) {
      toast.error("Please select a valid student to update.");
      return;
    }

    try {
      console.log(`Updating performance for student ID: ${editStudent._id}`, data);
      const updateData = {
        performance: data.performance,
        projectsDone: data.projectsDone,
      };
      const response = await axios.put(
        `http://localhost:5000/api/performance/${editStudent._id}`,
        updateData,
        { timeout: 10000 }
      );
      setStudents((prev) =>
        prev.map((student) =>
          student._id === editStudent._id ? { ...student, ...response.data.data } : student
        )
      );
      toast.success("Performance updated successfully!");
      setIsUpdating(false);
      form.reset();
      setEditStudent(null);
      await fetchStudents();
    } catch (error) {
      console.error("Error updating performance:", error.message, error.response?.data);
      toast.error(error.response?.data?.error || "Failed to update performance.");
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
    if (!window.confirm(`Are you sure you want to delete ${selectedRows.length} student(s)?`)) return;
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
      toast.success(`Successfully deleted ${selectedRows.length} student(s)!`);
    } catch (error) {
      console.error("Error deleting bulk students:", error.message, error.stack);
      toast.error("Failed to delete selected students.");
    }
  };

  // Handle individual delete
  const handleDelete = async (studentId) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      console.log(`Deleting student: ${studentId}`);
      await axios.delete(`http://localhost:5000/api/performance/${studentId}`);
      await fetchStudents();
      toast.success("Student deleted successfully!");
    } catch (error) {
      console.error("Error deleting student:", error.message, error.stack);
      toast.error("Failed to delete student.");
    }
  };

  // Handle edit click
  const handleEditClick = (student) => {
    setEditStudent(student);
    form.reset({
      name: student.name || "",
      email: student.email || "",
      phoneNo: student.phoneNo || "",
      performance: student.performance || "Average",
      projectsDone: student.projectsDone !== undefined ? student.projectsDone : 0,
      internshipstartdate: student.internshipstartdate || "",
      internshipenddate: student.internshipenddate || "",
      internshipCompletionDate: student.internshipCompletionDate || "",
      batch: student.batch || undefined,
      courseName: student.courseName || "",
      alignedInternship: student.alignedInternship || "",
      companyName: student.companyName || "",
      skills: student.skills || [],
      hrRound: student.hrRound || undefined,
      techRound: student.techRound || undefined,
      resume: student.resume || "",
      domain: student.domain || "",
      hrContact: student.hrContact || "",
      startYear: student.startYear || undefined,
      endYear: student.endYear || undefined,
    });
    setIsUpdating(true);
  };

  // Handle cancel
  const handleCancel = () => {
    setIsUpdating(false);
    setEditStudent(null);
    form.reset();
  };

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <Card className="card-hover border-primary-100/50 backdrop-blur-md">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
              {isUpdating ? "Update Student Performance" : "Student Performance"}
            </CardTitle>
            {!isUpdating && (
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsUpdating(true)}
                  className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Update Performance
                </Button>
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
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isUpdating ? (
            <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Combobox Name Field */}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-4 items-center gap-4">
                          <FormLabel className="text-right font-medium text-primary-700">Name</FormLabel>
                          <div className="col-span-3">
                            <FormControl>
                              <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openCombobox}
                                    className={cn(
                                      "col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm justify-start text-left font-normal",
                                      !field.value && "text-primary-600/50"
                                    )}
                                  >
                                    {field.value || "Select student name"}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0 bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
                                  <Command>
                                    <CommandInput
                                      placeholder="Search student name..."
                                      onValueChange={(value) => handleNameChange(value)}
                                    />
                                    <CommandEmpty>No student found.</CommandEmpty>
                                    <CommandGroup>
                                      {nameOptions.map((name) => (
                                        <CommandItem
                                          key={name}
                                          value={name}
                                          onSelect={() => handleNameSelect(name)}
                                          className="hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart"
                                        >
                                          <Check
                                            className={cn(
                                              "mr-2 h-4 w-4",
                                              field.value === name ? "opacity-100" : "opacity-0"
                                            )}
                                          />
                                          {name}
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </FormControl>
                            <FormMessage className="text-destructive" />
                          </div>
                        </FormItem>
                      )}
                    />
                    {/* Email Field (Read-only) */}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-4 items-center gap-4">
                          <FormLabel className="text-right font-medium text-primary-700">Email</FormLabel>
                          <div className="col-span-3">
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="Email"
                                className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                                {...field}
                                disabled
                              />
                            </FormControl>
                            <FormMessage className="text-destructive" />
                          </div>
                        </FormItem>
                      )}
                    />
                    {/* Phone Field (Read-only) */}
                    <FormField
                      control={form.control}
                      name="phoneNo"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-4 items-center gap-4">
                          <FormLabel className="text-right font-medium text-primary-700">Phone No.</FormLabel>
                          <div className="col-span-3">
                            <FormControl>
                              <Input
                                type="tel"
                                placeholder="Phone Number"
                                className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                                {...field}
                                disabled
                              />
                            </FormControl>
                            <FormMessage className="text-destructive" />
                          </div>
                        </FormItem>
                      )}
                    />
                    {/* Performance Dropdown */}
                    <FormField
                      control={form.control}
                      name="performance"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-4 items-center gap-4">
                          <FormLabel className="text-right font-medium text-primary-700">Performance</FormLabel>
                          <div className="col-span-3">
                            <FormControl>
                              <Select onValueChange={field.onChange} value={field.value || ""}>
                                <SelectTrigger className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm">
                                  <SelectValue placeholder="Select performance" />
                                </SelectTrigger>
                                <SelectContent className="bg-white/90 border-primary-100/50 rounded-xl shadow-xl backdrop-blur-md animate-in slide-in-from-top">
                                  <SelectItem value="Average" className="hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart">Average</SelectItem>
                                  <SelectItem value="Good" className="hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart">Good</SelectItem>
                                  <SelectItem value="Excellent" className="hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart">Excellent</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage className="text-destructive" />
                          </div>
                        </FormItem>
                      )}
                    />
                    {/* Number of Projects */}
                    <FormField
                      control={form.control}
                      name="projectsDone"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-4 items-center gap-4">
                          <FormLabel className="text-right font-medium text-primary-700">Number of Projects</FormLabel>
                          <div className="col-span-3">
                            <FormControl>
                              <div className="flex items-center gap-4">
                                <Slider
                                  min={0}
                                  max={50}
                                  step={1}
                                  value={[field.value !== undefined ? field.value : 0]}
                                  onValueChange={(value) => field.onChange(value[0])}
                                  className="w-full"
                                />
                                <span className="font-medium text-primary-800">{field.value !== undefined ? field.value : 0}</span>
                              </div>
                            </FormControl>
                            <FormMessage className="text-destructive" />
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end gap-2 mt-6">
                    <Button
                      type="button"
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
                      Update
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          ) : (
            students.length === 0 ? (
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
                                className="flex items-center gap-2 p-2 hover:bg-primary-50/80 rounded-lg cursor-pointer transition-all duration-300 ease-in-out-quart transform hover:scale-105"
                                onClick={() => handleEditClick(student)}
                              >
                                <Edit className="h-4 w-4 text-primary-600" />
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
            )
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default Performance;