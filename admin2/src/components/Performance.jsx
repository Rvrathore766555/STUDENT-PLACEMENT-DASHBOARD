import React, { useState } from 'react';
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

// Form validation schema
const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  phone: z.string().length(10, { message: "Phone number must be 10 digits" }).regex(/^[0-9]+$/, "Phone number must contain only digits"),
  performance: z.enum(["Average", "Good", "Excellent"], { message: "Performance is required" }),
  projectsDone: z.number().min(0).max(50),
});

function Performance() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [students, setStudents] = useState([]); // Blank table initially
  const [selectedRows, setSelectedRows] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editStudent, setEditStudent] = useState(null);

  // Initialize form
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      performance: "Average",
      projectsDone: 0,
    },
  });

  // Handle form submission
  const onSubmit = (data) => {
    if (editStudent) {
      // Edit existing student
      setStudents(students.map((student) =>
        student.id === editStudent.id ? { ...student, ...data } : student
      ));
      setEditStudent(null);
    } else {
      // Add new student
      setStudents([...students, { ...data, id: Date.now() }]);
    }
    setIsFormOpen(false);
    form.reset();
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
      setSelectedRows(students.map((student) => student.id));
    }
  };

  // Handle bulk delete
  const handleBulkDeleteClick = () => {
    if (selectedRows.length > 0) {
      setIsDeleteModalOpen(true);
    }
  };

  const handleConfirmBulkDelete = () => {
    setStudents(students.filter((student) => !selectedRows.includes(student.id)));
    setSelectedRows([]);
    setIsDeleteModalOpen(false);
  };

  // Handle individual delete
  const handleDeleteClick = (studentId) => {
    setStudentToDelete(studentId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    setStudents(students.filter((student) => student.id !== studentToDelete));
    setStudentToDelete(null);
    setIsDeleteModalOpen(false);
  };

  // Handle edit click
  const handleEditClick = (student) => {
    setEditStudent(student);
    form.reset({
      name: student.name,
      email: student.email,
      phone: student.phone,
      performance: student.performance,
      projectsDone: student.projectsDone,
    });
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 p-6">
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
          Create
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
              <TableHead className="text-teal-800 font-semibold">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length > 0 ? (
              students.map((student) => (
                <TableRow key={student.id} className="hover:bg-teal-50">
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(student.id)}
                      onChange={() => handleRowSelect(student.id)}
                    />
                  </TableCell>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.phone}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>-</TableCell>
                  <TableCell>-</TableCell>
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
                          className="p-2 hover:bg-red-100 cursor-pointer text-red-600 flex items-center gap-2"
                          onClick={() => handleDeleteClick(student.id)}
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
                <TableCell colSpan={12} className="text-center text-gray-500">
                  No data available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editStudent ? "Edit Student Details" : "Create Student Details"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
              {/* Name Field */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right text-teal-800">Name</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          placeholder="Enter student name"
                          className="border-teal-300 focus:border-teal-500 focus:ring-teal-500"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </div>
                  </FormItem>
                )}
              />
              {/* Email Field */}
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
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </div>
                  </FormItem>
                )}
              />
              {/* Phone Field */}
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
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className="border-teal-300 focus:border-teal-500 focus:ring-teal-500">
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
              {/* Number of Projects Slider */}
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
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                            className="w-full"
                          />
                          <span className="text-teal-800">{field.value}</span>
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
                  className="bg-gray-200 hover:bg-gray-300"
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700"
                >
                  {editStudent ? "Update" : "Submit"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600">
            This action cannot be undone. Are you sure you want to delete {studentToDelete ? "this student" : "the selected students"}?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setStudentToDelete(null);
              }}
              className="bg-gray-200 hover:bg-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={studentToDelete ? handleConfirmDelete : handleConfirmBulkDelete}
              className="bg-red-600 hover:bg-red-700"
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