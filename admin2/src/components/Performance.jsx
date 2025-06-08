import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MoreVertical, Edit, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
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
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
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
      setIsFormOpen(false);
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
  const handleBulkDeleteClick = () => {
    if (selectedRows.length > 0) {
      setIsDeleteModalOpen(true);
    }
  };

  const handleConfirmBulkDelete = async () => {
    try {
      console.log(`Deleting bulk students: ${selectedRows}`);
      await Promise.all(
        selectedRows.map((id) =>
          axios.delete(`http://localhost:5000/api/performance/${id}`)
        )
      );
      await fetchStudents();
      setSelectedRows([]);
      setIsDeleteModalOpen(false);
      toast.success("Selected students deleted successfully!");
    } catch (error) {
      console.error("Error deleting bulk students:", error.message, error.stack);
      toast.error("Failed to delete selected students.");
    }
  };

  // Handle individual delete
  const handleDeleteClick = (studentId) => {
    setStudentToDelete(studentId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      console.log(`Deleting student: ${studentToDelete}`);
      await axios.delete(`http://localhost:5000/api/performance/${studentToDelete}`);
      await fetchStudents();
      setStudentToDelete(null);
      setIsDeleteModalOpen(false);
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
    setIsFormOpen(true);
  };

  return (
    <div className="container mx-auto p-4">
      <ToastContainer position="top-center" autoClose={3000} />
      <h1 className="text-2xl font-bold mb-4">Student Performance</h1>
      {/* Top-right buttons */}
      <div className="flex justify-end mb-4 gap-2">
        <Button
          className="bg-blue-500 text-white hover:bg-blue-600 font-semibold"
          onClick={() => {
            setEditStudent(null);
            form.reset();
            setIsFormOpen(true);
          }}
        >
          Update Performance
        </Button>
        <Button
          className="bg-red-500 text-white hover:bg-red-600 font-semibold"
          onClick={handleBulkDeleteClick}
          disabled={selectedRows.length === 0}
        >
          Delete
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div
          className="max-h-[400px] overflow-y-auto"
          ref={tableRef}
          onScroll={handleScroll}
        >
          <table className="min-w-full bg-white border border-gray-200">
            <thead className="sticky top-0 bg-white z-10">
              <tr>
                <th className="py-2 px-4 border-b">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={selectedRows.length === students.length && students.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="py-2 px-4 border-b">
                  <div className="flex items-center">
                    Name
                    {showScrollUp && (
                      <ArrowUp className="ml-2 h-4 w-4 text-gray-500" />
                    )}
                    {showScrollDown && (
                      <ArrowDown className="ml-2 h-4 w-4 text-gray-500" />
                    )}
                  </div>
                </th>
                <th className="py-2 px-4 border-b">Phone Number</th>
                <th className="py-2 px-4 border-b">Email</th>
                <th className="py-2 px-4 border-b">Start Date</th>
                <th className="py-2 px-4 border-b">End Date</th>
                <th className="py-2 px-4 border-b">Completion Date</th>
                <th className="py-2 px-4 border-b">Course</th>
                <th className="py-2 px-4 border-b">Internship</th>
                <th className="py-2 px-4 border-b">HR Round</th>
                <th className="py-2 px-4 border-b">Tech Round</th>
                <th className="py-2 px-4 border-b">Skills</th>
                <th className="py-2 px-4 border-b">Performance Rating</th>
                <th className="py-2 px-4 border-b">Projects Done</th>
                <th className="py-2 px-4 border-b">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.length > 0 ? (
                students.map((student) => (
                  <tr key={student._id} className="border-b">
                    <td className="py-2 px-4 border-b">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={selectedRows.includes(student._id)}
                        onChange={() => handleRowSelect(student._id)}
                      />
                    </td>
                    <td className="py-2 px-4 border-b">{student.name || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.phoneNo || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.email || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.internshipstartdate || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.internshipenddate || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.internshipCompletionDate || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.courseName || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.alignedInternship || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.hrRound || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.techRound || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.skills?.join(", ") || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.performance || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.projectsDone !== undefined ? student.projectsDone : "N/A"}</td>
                    <td className="py-2 px-4 border-b">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="h-8 w-8 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-white border border-gray-200 rounded-md shadow-lg">
                          <DropdownMenuItem
                            className="px-2 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                            onClick={() => handleEditClick(student)}
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="px-2 py-2 hover:bg-red-100 cursor-pointer flex items-center gap-2 text-red-600"
                            onClick={() => handleDeleteClick(student._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={15} className="py-2 px-4 border-b text-center text-gray-500">
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby="form-dialog-description">
          <DialogHeader>
            <DialogTitle>Update Student Performance</DialogTitle>
            <p id="form-dialog-description" className="text-gray-600">
              Select a student and update their performance details.
            </p>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
              {/* Combobox Name Field */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right font-semibold">Name</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openCombobox}
                              className={cn(
                                "w-full justify-between border-gray-200",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value || "Select student name"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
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
                      <FormMessage className="text-red-500" />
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
                    <FormLabel className="text-right font-semibold">Email</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter email"
                          className="border-gray-200"
                          {...field}
                          disabled
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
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
                    <FormLabel className="text-right font-semibold">Phone No.</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="Enter phone number"
                          className="border-gray-200"
                          {...field}
                          disabled
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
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
                    <FormLabel className="text-right font-semibold">Performance</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <SelectTrigger className="border-gray-200">
                            <SelectValue placeholder="Select performance" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Average">Average</SelectItem>
                            <SelectItem value="Good">Good</SelectItem>
                            <SelectItem value="Excellent">Excellent</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-red-500" />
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
                    <FormLabel className="text-right font-semibold">Number of Projects</FormLabel>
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
                          <span className="font-semibold">{field.value !== undefined ? field.value : 0}</span>
                        </div>
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </div>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  className="border-gray-300 hover:bg-gray-100"
                  onClick={() => {
                    setIsFormOpen(false);
                    setEditStudent(null);
                    form.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 font-semibold"
                >
                  Update
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[425px]" aria-describedby="delete-dialog-description">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <p id="delete-dialog-description" className="text-gray-600">
              This action cannot be undone. Are you sure you want to delete {studentToDelete ? "this student" : "the selected students"}?
            </p>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setStudentToDelete(null);
              }}
              className="border-gray-300 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              onClick={studentToDelete ? handleConfirmDelete : handleConfirmBulkDelete}
              className="bg-red-500 hover:bg-red-600 font-semibold"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Performance;