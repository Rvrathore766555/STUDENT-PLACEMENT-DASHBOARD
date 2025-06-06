import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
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
// Note: The following import is causing the error because the Popover component is not installed.
// To fix this, run: npx shadcn@latest add popover
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Form validation schema
const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }).optional(),
  phone: z.string().length(10, { message: "Phone number must be 10 digits" }).regex(/^[0-9]+$/, "Phone number must contain only digits").optional(),
  performance: z.enum(["Average", "Good", "Excellent"]).optional(),
  projectsDone: z.number().min(0).max(50).optional(),
  startYear: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    "Start date must be in DD/MM/YYYY format"
  ).optional(),
  endYear: z.string().regex(
    /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
    "End date must be in DD/MM/YYYY format"
  ).optional(),
  batch: z.string().optional(),
  course: z.string().optional(),
  internship: z.string().optional(),
  company: z.string().optional(),
  skills: z.array(z.string()).optional(),
  hrRound: z.string().optional(),
  techRound: z.string().optional(),
  resume: z.string().optional(),
  domain: z.string().optional(),
  hrContact: z.string().optional(),
});

function Performance() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [editStudent, setEditStudent] = useState(null);
  const [nameOptions, setNameOptions] = useState([]); // For autocomplete suggestions
  const [openCombobox, setOpenCombobox] = useState(false);

  // Initialize form
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      performance: undefined,
      projectsDone: undefined,
      startYear: "",
      endYear: "",
      batch: "",
      course: "",
      internship: "",
      company: "",
      skills: [],
      hrRound: "",
      techRound: "",
      resume: "",
      domain: "",
      hrContact: "",
    },
  });

  // Fetch students from PERFORMANCE_BACKEND for table display
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get("http://localhost:5002/api/performance", {
          timeout: 10000,
        });
        setStudents(response.data);
        // Set names for autocomplete suggestions
        const names = [...new Set(response.data.map((student) => student.name))];
        setNameOptions(names);
        toast.success("Students data fetched successfully!");
      } catch (error) {
        console.error("Error fetching students:", error);
        toast.error("Failed to fetch students data.");
      }
    };
    fetchStudents();
  }, []);

  // Fetch student details for auto-fill when a name is selected
  const fetchStudentDetails = async (selectedName) => {
    try {
      const response = await axios.get("http://localhost:5002/api/performance");
      const student = response.data.find((item) => item.name === selectedName);
      if (student) {
        setEditStudent(student); // Set editStudent to enable update mode
        form.reset({
          name: student.name || "",
          email: student.email || "",
          phone: student.phone || "",
          performance: student.performance || undefined,
          projectsDone: student.projectsDone !== undefined ? student.projectsDone : undefined,
          startYear: student.startYear || "",
          endYear: student.endYear || "",
          batch: student.batch || "",
          course: student.course || "",
          internship: student.internship || "",
          company: student.company || "",
          skills: student.skills || [],
          hrRound: student.hrRound || "",
          techRound: student.techRound || "",
          resume: student.resume || "",
          domain: student.domain || "",
          hrContact: student.hrContact || "",
        });
      } else {
        toast.error("No matching student found.");
        setEditStudent(null);
      }
    } catch (error) {
      console.error("Error fetching student details:", error);
      toast.error("Failed to fetch student details.");
    }
  };

  // Handle name change for combobox input
  const handleNameChange = (value) => {
    form.setValue("name", value || "");
    const filteredOptions = students
      .map((student) => student.name)
      .filter((name) => name.toLowerCase().includes(value.toLowerCase()));
    setNameOptions([...new Set(filteredOptions)]);
  };

  // Handle name selection from combobox
  const handleNameSelect = (value) => {
    form.setValue("name", value || "");
    form.setValue("email", "");
    form.setValue("phone", "");
    if (value) {
      fetchStudentDetails(value);
    } else {
      setEditStudent(null);
    }
    setOpenCombobox(false);
  };

  // Handle form submission
  const onSubmit = async (data) => {
    console.log("Form submitted with data:", data); // Debugging log
    console.log("Form errors:", form.formState.errors); // Debugging log

    if (!editStudent) {
      toast.error("Please select a student to update.");
      return;
    }

    try {
      // Only send performance and projectsDone for update
      const updateData = {
        performance: data.performance,
        projectsDone: data.projectsDone,
      };
      console.log("Update data to send:", updateData); // Debugging log

      // Update existing student
      const response = await axios.put(
        `http://localhost:5002/api/performance/${editStudent._id}`,
        updateData
      );
      console.log("Update response:", response.data); // Debugging log
      setStudents(students.map((student) =>
        student._id === editStudent._id ? { ...student, ...updateData } : student
      ));
      toast.success("Student updated successfully!");
      setIsFormOpen(false);
      form.reset();
      setEditStudent(null);
    } catch (error) {
      console.error("Error updating student:", error.response?.data || error.message); // Debugging log
      toast.error(error.response?.data?.message || "Failed to update student data.");
    }
  };

  // Handle row selection for bulk delete
  const handleRowSelect = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  // Handle select all rows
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
      await Promise.all(
        selectedRows.map(async (id) => {
          await axios.delete(`http://localhost:5002/api/performance/${id}`);
        })
      );
      const remainingStudents = students.filter((student) => !selectedRows.includes(student._id));
      setStudents(remainingStudents);
      setNameOptions([...new Set(remainingStudents.map((student) => student.name))]);
      setSelectedRows([]);
      setIsDeleteModalOpen(false);
      toast.success("Selected students deleted successfully!");
    } catch (error) {
      console.error("Error deleting students:", error);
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
      await axios.delete(`http://localhost:5002/api/performance/${studentToDelete}`);
      const remainingStudents = students.filter((student) => student._id !== studentToDelete);
      setStudents(remainingStudents);
      setNameOptions([...new Set(remainingStudents.map((student) => student.name))]);
      setStudentToDelete(null);
      setIsDeleteModalOpen(false);
      toast.success("Student deleted successfully!");
    } catch (error) {
      console.error("Error deleting student:", error);
      toast.error("Failed to delete student.");
    }
  };

  // Handle edit click
  const handleEditClick = (student) => {
    setEditStudent(student);
    form.reset({
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      performance: student.performance || undefined,
      projectsDone: student.projectsDone !== undefined ? student.projectsDone : undefined,
      startYear: student.startYear || "",
      endYear: student.endYear || "",
      batch: student.batch || "",
      course: student.course || "",
      internship: student.internship || "",
      company: student.company || "",
      skills: student.skills || [],
      hrRound: student.hrRound || "",
      techRound: student.techRound || "",
      resume: student.resume || "",
      domain: student.domain || "",
      hrContact: student.hrContact || "",
    });
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 p-6">
      <ToastContainer position="top-center" autoClose={3000} />
      {/* Top-right Create and Delete buttons */}
      <div className="flex justify-end mb-4 gap-2">
        <Button
          className="bg-teal-600 hover:bg-teal-700 hover:shadow-md transition-all"
          onClick={() => {
            setEditStudent(null);
            form.reset();
            setIsFormOpen(true);
          }}
        >
          Update Performance
        </Button>
        <Button
          className="bg-red-600 hover:bg-red-700 hover:shadow-md transition-all"
          onClick={handleBulkDeleteClick}
          disabled={selectedRows.length === 0}
        >
          Delete
        </Button>
      </div>

      {/* Table */}
      <div className="mt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-teal-800 font-semibold">
                <input
                  type="checkbox"
                  checked={selectedRows.length === students.length && students.length > 0}
                  onChange={handleSelectAll}
                />
              </TableHead>
              <TableHead className="text-teal-800 font-semibold">Name</TableHead>
              <TableHead className="text-teal-800 font-semibold">Phone Number</TableHead>
              <TableHead className="text-teal-800 font-semibold">Email</TableHead>
              <TableHead className="text-teal-800 font-semibold">Start Date</TableHead>
              <TableHead className="text-teal-800 font-semibold">End Date</TableHead>
              <TableHead className="text-teal-800 font-semibold">Course</TableHead>
              <TableHead className="text-teal-800 font-semibold">Internship</TableHead>
              <TableHead className="text-teal-800 font-semibold">HR Round</TableHead>
              <TableHead className="text-teal-800 font-semibold">Tech Round</TableHead>
              <TableHead className="text-teal-800 font-semibold">Skills</TableHead>
              <TableHead className="text-teal-800 font-semibold">Performance Rating</TableHead>
              <TableHead className="text-teal-800 font-semibold">Projects Done</TableHead>
              <TableHead className="text-teal-800 font-semibold">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length > 0 ? (
              students.map((student) => (
                <TableRow key={student._id} className="hover:bg-teal-50">
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(student._id)}
                      onChange={() => handleRowSelect(student._id)}
                    />
                  </TableCell>
                  <TableCell>{student.name || "N/A"}</TableCell>
                  <TableCell>{student.phone || "N/A"}</TableCell>
                  <TableCell>{student.email || ""}</TableCell>
                  <TableCell>{student.startYear || "N/A"}</TableCell>
                  <TableCell>{student.endYear || "N/A"}</TableCell>
                  <TableCell>{student.course || "N/A"}</TableCell>
                  <TableCell>{student.internship || "N/A"}</TableCell>
                  <TableCell>{student.hrRound || "N/A"}</TableCell>
                  <TableCell>{student.techRound || "N/A"}</TableCell>
                  <TableCell>{student.skills?.join(", ") || ""}</TableCell>
                  <TableCell>{student.performance || ""}</TableCell>
                  <TableCell>{student.projectsDone !== undefined ? student.projectsDone : ""}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="hover:bg-teal-100 p-2 rounded-full"
                        >
                          <MoreVertical className="h-4 w-4 text-teal-600" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-white border border-teal-300 rounded-md shadow-lg">
                        <DropdownMenuItem
                          className="p-2 hover:bg-teal-100 cursor-pointer text-teal-800 flex items-center gap-2"
                          onClick={() => handleEditClick(student)}
                        >
                          <Edit className="h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="p-2 hover:bg-red-100 text-red-600 flex items-center gap-2"
                          onClick={() => handleDeleteClick(student._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={14} className="text-center text-gray-500">
                  No data available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby="form-dialog-description">
          <DialogHeader>
            <DialogTitle>Update Student Performance</DialogTitle>
          </DialogHeader>
          <p id="form-dialog-description" className="text-gray-600">
            Select a student and update their performance details.
          </p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
              {/* Combobox Name Field */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right text-teal-800">Name</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openCombobox}
                              className={cn(
                                "w-full justify-between border-teal-300 focus:border-teal-500 focus:ring-teal-500",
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
                    <FormLabel className="text-right text-teal-800">Email</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter email"
                          className="border-teal-300 focus:border-teal-500 focus:ring-teal-500"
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
                name="phone"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right text-teal-800">Phone No.</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="Enter phone number"
                          className="border-teal-300 focus:border-teal-500 focus:ring-teal-500"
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
                    <FormLabel className="text-right text-teal-800">Performance</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <SelectTrigger className="border-teal-300 focus:border-teal-500 focus:ring-teal-300">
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
                    <FormLabel className="text-right text-teal-800">Number of Projects</FormLabel>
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
                          <span className="text-teal-800">{field.value !== undefined ? field.value : ""}</span>
                        </div>
                      </FormControl>
                    </div>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  className="border-gray-300"
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700"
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
          </DialogHeader>
          <p id="delete-dialog-description" className="text-gray-600">
            This action cannot be undone. Are you sure you want to delete {studentToDelete ? "this student" : "the selected students"}?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setStudentToDelete(null);
              }}
              className="border-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={studentToDelete ? handleConfirmDelete : handleConfirmBulkDelete}
              className="bg-red-500 hover:bg-red-600"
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