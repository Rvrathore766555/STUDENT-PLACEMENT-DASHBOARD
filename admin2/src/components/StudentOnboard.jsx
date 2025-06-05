import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import axios from 'axios';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Form validation schema
const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  phone: z.string().length(10, { message: "Phone number must be 10 digits" }).regex(/^[0-9]+$/, "Phone number must contain only digits"),
  startDate: z.string().min(1, { message: "Start date is required" }),
  endDate: z.string().min(1, { message: "End date is required" }),
});

function StudentOnboard() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Initialize form with react-hook-form and zod validation
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      startDate: "",
      endDate: "",
    },
  });

  // Fetch initial list of students when component mounts
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get('http://localhost:5001/api/students');
        setStudents(response.data);
      } catch (err) {
        console.error('Error fetching students:', err.message, err.response?.data);
        setError('Failed to fetch student data: ' + err.message);
      }
    };

    fetchStudents();
  }, []);

  // Fetch names as the user types in the Name field from the Internship collection
  const handleNameSearch = async (value) => {
    if (value.length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    try {
      const response = await axios.get('http://localhost:5000/api/internships', {
        params: { name: value },
      });
      setSearchResults(response.data);
      setShowDropdown(response.data.length > 0);
    } catch (err) {
      console.error('Error searching names:', err.message);
      setSearchResults([]);
      setShowDropdown(false);
    }
  };

  // Handle selecting a name from the search results
  const handleNameSelect = (student) => {
    form.setValue('name', student.name);
    form.setValue('email', student.email);
    form.setValue('phone', student.phoneNo);
    setShowDropdown(false);
    setSearchResults([]);
  };

  // Form submit handler to save to the Student collection
  const onSubmit = async (data) => {
    try {
      console.log("Form data submitted:", data);
      
      // Extract year from date strings
      const startYear = new Date(data.startDate).getFullYear();
      const endYear = new Date(data.endDate).getFullYear();

      // Save to the Student collection
      const response = await axios.post('http://localhost:5001/api/students', {
        name: data.name,
        email: data.email,
        phone: data.phone,
        startYear,
        endYear,
      });

      console.log("API response:", response.data);
      
      // Fetch updated list of students from Student collection
      const updatedStudents = await axios.get('http://localhost:5001/api/students');
      setStudents(updatedStudents.data);
      setIsFormOpen(false);
      form.reset();
      setError('');
    } catch (err) {
      console.error('Error saving student:', err.message, err.response?.data);
      setError(`Failed to save student data: ${err.message}. Check server logs for more details.`);
    }
  };

  console.log("Current students state:", students);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 p-6">
      {/* Top-right Create button */}
      <div className="flex justify-end mb-4">
        <Button
          className="bg-teal-600 hover:bg-teal-700 hover:shadow-md transition-all"
          onClick={() => setIsFormOpen(true)}
        >
          Create
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 text-red-500 text-center">{error}</div>
      )}

      {/* Students Table */}
      <div className="mt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-teal-800 font-semibold">Name</TableHead>
              <TableHead className="text-teal-800 font-semibold">Email</TableHead>
              <TableHead className="text-teal-800 font-semibold">Phone No.</TableHead>
              <TableHead className="text-teal-800 font-semibold">Start Year</TableHead>
              <TableHead className="text-teal-800 font-semibold">End Year</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length > 0 ? (
              students.map((student) => (
                <TableRow key={student._id} className="hover:bg-teal-50">
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.phone}</TableCell>
                  <TableCell>{student.startYear}</TableCell>
                  <TableCell>{student.endYear}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-gray-500">
                  No students found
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
            <DialogTitle>Create Student Details</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
              {/* Name Field with Autocomplete */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right text-teal-800">Name</FormLabel>
                    <div className="col-span-3 relative">
                      <FormControl>
                        <Input
                          placeholder="Enter student name"
                          className="border-teal-300 focus:border-teal-500 focus:ring-teal-500"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleNameSearch(e.target.value);
                          }}
                        />
                      </FormControl>
                      {showDropdown && searchResults.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-teal-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                          {searchResults.map((student) => (
                            <div
                              key={student._id}
                              className="p-2 hover:bg-teal-100 cursor-pointer text-teal-800"
                              onClick={() => handleNameSelect(student)}
                            >
                              {student.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <FormMessage className="col-span-3 col-start-2 text-red-500" />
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
              {/* Start Date Field */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right text-teal-800">Start Date</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          type="date"
                          className="border-teal-300 focus:border-teal-500 focus:ring-teal-500"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </div>
                  </FormItem>
                )}
              />
              {/* End Date Field */}
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right text-teal-800">End Date</FormLabel>
                    <div className="col-span-3">
                      <FormControl>
                        <Input
                          type="date"
                          className="border-teal-300 focus:border-teal-500 focus:ring-teal-500"
                          {...field}
                        />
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
                  Submit
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default StudentOnboard;