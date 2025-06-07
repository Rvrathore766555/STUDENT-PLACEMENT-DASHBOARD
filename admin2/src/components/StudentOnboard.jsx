import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, ArrowUp, ArrowDown } from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";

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
  const [openDialog, setOpenDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [editStudentId, setEditStudentId] = useState(null);
  const [completedRows, setCompletedRows] = useState(new Set());
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState(new Set());
  const tableRef = useRef(null);

  const fetchNameSuggestions = async (query) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(query)}`
      );
      if (!Array.isArray(response.data.data)) {
        console.error("Unexpected response format:", response.data);
        toast.error("Invalid data format from internship API.");
        setNameOptions([]);
        return;
      }
      const names = [...new Set(response.data.data.map((item) => item.name))].filter((name) =>
        name.toLowerCase().includes(query.toLowerCase())
      );
      setNameOptions(names);
    } catch (error) {
      console.error("Error fetching name suggestions from INTERNSHIP_RANVEER:", error.message);
      toast.error("Failed to fetch name suggestions.");
      setNameOptions([]);
    }
  };

  const fetchStudentDetails = async (selectedName) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(selectedName)}`
      );
      if (!Array.isArray(response.data.data)) {
        console.error("Unexpected response format:", response.data);
        toast.error("Invalid data format from internship API.");
        return;
      }
      const student = response.data.data.find((item) => item.name === selectedName);
      if (student) {
        setFormData((prevFormData) => ({
          ...prevFormData,
          name: student.name || "",
          email: student.email || "",
          phoneNo: student.phoneNo || "",
        }));
      } else {
        toast.error("No matching student found.");
      }
    } catch (error) {
      console.error("Error fetching student details from INTERNSHIP_RANVEER:", error.message);
      toast.error("Failed to fetch student details.");
    }
  };

  const fetchFullStudentData = async (selectedName) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(selectedName)}`
      );
      if (!Array.isArray(response.data.data)) {
        console.error("Unexpected response format:", response.data);
        throw new Error("Invalid data format from internship API.");
      }
      const student = response.data.data.find((item) => item.name === selectedName);
      if (student) {
        return {
          name: student.name || "",
          email: student.email || "",
          phoneNo: student.phoneNo || "",
          batch: student.batch ? student.batch.toString() : "",
          startYear: student.startYear ? student.startYear.toString() : "",
          endYear: student.endYear ? student.endYear.toString() : "",
          courseName: student.courseName || "",
          skills: Array.isArray(student.skills) ? student.skills : [],
          resume: student.resume || "",
          hrRound: student.hrRound || "",
          techRound: student.techRound || "",
          alignedInternship: student.alignedInternship || "",
          companyName: student.companyName || "",
          domain: student.domain || "",
          hrContact: student.hrContact ? student.hrContact.toString() : "",
        };
      } else {
        throw new Error("No matching student found.");
      }
    } catch (error) {
      console.error("Error fetching full student data from INTERNSHIP_RANVEER:", error.message);
      throw error;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setFormData({ ...formData, name: value || "" });
    if (value && value.length > 0) {
      fetchNameSuggestions(value);
    } else {
      setNameOptions([]);
    }
  };

  const handleNameSelect = (value) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      name: value || "",
      email: "",
      phoneNo: "",
    }));
    if (value) {
      fetchStudentDetails(value);
    }
  };

  const formatDate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const parseDateString = (dateString) => {
    if (!dateString || !/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(dateString)) return null;
    const [day, month, year] = dateString.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/students", {
        timeout: 10000,
      });
      const parsedStudents = response.data.map((student) => ({
        ...student,
        internshipstartdate: student.internshipstartdate,
        internshipenddate: student.internshipenddate,
        internshipCompletionDate: student.internshipCompletionDate || null,
      }));
      const sortedStudents = [...parsedStudents].sort((a, b) => b._id.localeCompare(a._id));
      setStudents(sortedStudents);
      setCompletedRows(new Set());
    } catch (error) {
      console.error("Error fetching students:", error.message);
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
      if (!emailRegex.test(formData.email.trim())) {
        return toast.error("Invalid email format.");
      }

      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(formData.phoneNo.trim())) {
        return toast.error("Phone number must be exactly 10 digits.");
      }

      if (!/^[A-Za-z\s]{3,50}$/.test(formData.name.trim())) {
        return toast.error("Name must be 3-50 characters, letters and spaces only.");
      }

      const internshipstartdateDate = formData.internshipstartdate;
      const internshipenddateDate = formData.internshipenddate;

      if (!(internshipstartdateDate instanceof Date) || isNaN(internshipstartdateDate)) {
        return toast.error("Start Date must be a valid date.");
      }
      if (!(internshipenddateDate instanceof Date) || isNaN(internshipenddateDate)) {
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
        fullStudentData = await fetchFullStudentData(formData.name.trim());
      } catch (error) {
        return toast.error("Failed to fetch complete student data from internship API: " + error.message);
      }

      const submissionData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phoneNo: formData.phoneNo.trim(),
        internshipstartdate: internshipstartdateFormatted,
        internshipenddate: internshipenddateFormatted,
        batch: parseInt(fullStudentData.batch, 10) || 0,
        startYear: parseInt(fullStudentData.startYear, 10) || 2000,
        endYear: parseInt(fullStudentData.endYear, 10) || 2001,
        courseName: fullStudentData.courseName || "Unknown",
        skills: fullStudentData.skills.length > 0 ? fullStudentData.skills : ["Unknown"],
        resume: fullStudentData.resume || "N/A",
        hrRound: fullStudentData.hrRound || "No",
        techRound: fullStudentData.techRound || "No",
        alignedInternship: fullStudentData.alignedInternship || "None",
        companyName: fullStudentData.companyName || "Unknown",
        domain: fullStudentData.domain || "Unknown",
        hrContact: fullStudentData.hrContact || "",
      };

      console.log("Submitting data to Student backend:", submissionData);

      const response = await axios.post(
        "http://localhost:5000/api/students",
        submissionData,
        { timeout: 10000 }
      );

      if (!response.data._id) {
        console.error("Backend response does not contain _id:", response.data);
        return toast.error("Failed to onboard student: No ID returned from backend.");
      }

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
      setOpenDialog(false);

      await fetchStudents();
    } catch (error) {
      console.error("Error onboarding student:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      const errorMessage =
        error.response?.data?.message || "Failed to onboard student. Please check all input data.";
      toast.error(errorMessage);
    }
  };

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
    setEditDialog(true);
  };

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
      if (!emailRegex.test(formData.email.trim())) {
        return toast.error("Invalid email format.");
      }

      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(formData.phoneNo.trim())) {
        return toast.error("Phone number must be exactly 10 digits.");
      }

      if (!/^[A-Za-z\s]{3,50}$/.test(formData.name.trim())) {
        return toast.error("Name must be 3-50 characters, letters and spaces only.");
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

      if (!(internshipstartdateDate instanceof Date) || isNaN(internshipstartdateDate)) {
        return toast.error("Start Date must be a valid date.");
      }
      if (!(internshipenddateDate instanceof Date) || isNaN(internshipenddateDate)) {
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
        name: formData.name.trim(),
        email: formData.email.trim(),
        phoneNo: formData.phoneNo.trim(),
        internshipstartdate: internshipstartdateFormatted,
        internshipenddate: internshipenddateFormatted,
        startYear,
        endYear,
      };

      const response = await axios.patch(
        `http://localhost:5000/api/students/${editStudentId}`,
        updateData,
        { timeout: 10000 }
      );

      if (!response.data._id) {
        console.error("Backend response does not contain _id:", response.data);
        return toast.error("Failed to update student: No ID returned from backend.");
      }

      setFormData({
        name: "",
        email: "",
        phoneNo: "",
        internshipstartdate: null,
        internshipenddate: null,
        startYear: "",
        endYear: "",
      });
      setEditDialog(false);
      setEditStudentId(null);
      toast.success("Student updated successfully!");
      await fetchStudents();
    } catch (error) {
      console.error("Error updating student:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      const errorMessage =
        error.response?.data?.message || "Failed to update student. Please check all input data.";
      toast.error(errorMessage);
    }
  };

  const handleDelete = async (studentId) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/students/${studentId}`, {
        timeout: 10000,
      });
      toast.success("Student deleted successfully!");
      await fetchStudents();
    } catch (error) {
      console.error("Error deleting student:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      const errorMessage =
        error.response?.data?.message || "Failed to delete student due to server error.";
      toast.error(errorMessage);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedStudents.size === 0) {
      toast.error("Please select at least one student to delete.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete ${selectedStudents.size} student(s)?`)) return;
    try {
      const deletePromises = Array.from(selectedStudents).map((studentId) =>
        axios.delete(`http://localhost:5000/api/students/${studentId}`, { timeout: 10000 })
      );
      await Promise.all(deletePromises);
      toast.success(`Successfully deleted ${selectedStudents.size} student(s)!`);
      setSelectedStudents(new Set());
      setShowDeleteMode(false);
      await fetchStudents();
    } catch (error) {
      console.error("Error deleting students:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      const errorMessage =
        error.response?.data?.message || "Failed to delete selected students due to server error.";
      toast.error(errorMessage);
    }
  };

  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedStudents(new Set());
  };

  const handleCheckboxChange = (studentId) => {
    setSelectedStudents((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(studentId)) {
        newSet.delete(studentId);
      } else {
        newSet.add(studentId);
      }
      return newSet;
    });
  };

  const handleCompleteClick = async (studentId, index, student) => {
    try {
      if (!studentId) {
        throw new Error("Invalid student ID. Please reload the page or re-onboard the student.");
      }

      const today = new Date();
      const formattedToday = formatDate(today);

      const updateResponse = await axios.patch(
        `http://localhost:5000/api/students/${studentId}`,
        { internshipCompletionDate: formattedToday },
        { timeout: 10000 }
      );

      if (!updateResponse.data) {
        throw new Error("Failed to update internship completion date in student backend.");
      }

      console.log("Student backend updated successfully:", updateResponse.data);

      const submissionData = {
        name: student.name || "",
        email: student.email || "",
        phoneNo: student.phoneNo || "",
        internshipstartdate: student.internshipstartdate || "",
        internshipenddate: student.internshipenddate || "",
        internshipCompletionDate: formattedToday,
      };

      console.log("Data being sent to PERFORMANCE_BACKEND:", submissionData);

      const performanceResponse = await axios.post(
        "http://localhost:5002/api/performance",
        submissionData,
        { timeout: 10000 }
      );

      if (!performanceResponse.data) {
        throw new Error("Failed to send data to performance backend.");
      }

      console.log("Performance backend response:", performanceResponse.data);

      setCompletedRows((prev) => new Set([...prev, studentId]));
      await fetchStudents();

      toast.success("Internship completion date updated and data sent to performance backend successfully!");
    } catch (error) {
      console.error("Error in handleCompleteClick:", error.response?.data || error.message);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update internship completion date or send data to performance backend.";
      toast.error(errorMessage);
    }
  };

  const handleEndDateButtonClick = (studentId) => {
    setCompletedRows((prev) => new Set([...prev, studentId]));
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      name: "",
      email: "",
      phoneNo: "",
      internshipstartdate: null,
      internshipenddate: null,
      startYear: "",
      endYear: "",
    });
  };

  const handleCloseEditDialog = () => {
    setEditDialog(false);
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
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="container mx-auto p-4">
      <ToastContainer position="top-center" autoClose={3000} />
      <h1 className="text-2xl font-bold mb-4 text-white">Student Onboarding</h1>

      <div className="flex justify-end mb-4 space-x-2">
        <Button
          onClick={handleOpenDialog}
          className="bg-blue-500 text-white hover:bg-blue-600"
        >
          Create Onboard
        </Button>
        <Button
          onClick={handleToggleDeleteMode}
          className={`text-white ${showDeleteMode ? 'bg-gray-500 hover:bg-gray-600' : 'bg-red-500 hover:bg-red-600'}`}
        >
          {showDeleteMode ? 'Cancel Delete' : 'Delete'}
        </Button>
        {showDeleteMode && (
          <Button
            onClick={handleBulkDelete}
            className="bg-red-500 text-white hover:bg-red-600"
            disabled={selectedStudents.size === 0}
          >
            Confirm Delete
          </Button>
        )}
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Onboard New Student</DialogTitle>
            <DialogDescription id="dialog-description">
              Fill in the details below to onboard a new student for their internship.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  placeholder="Name"
                  name="name"
                  value={formData.name}
                  onChange={handleNameChange}
                  className="w-full"
                  required
                />
                {nameOptions.length > 0 && (
                  <Select onValueChange={handleNameSelect}>
                    <SelectTrigger className="w-full mt-1">
                      <SelectValue placeholder="Select a name" />
                    </SelectTrigger>
                    <SelectContent>
                      {nameOptions.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <Input
                placeholder="Email ID"
                name="email"
                value={formData.email || ""}
                onChange={handleInputChange}
                className="w-full"
                required
                readOnly
              />
              <Input
                placeholder="Phone Number"
                name="phoneNo"
                value={formData.phoneNo || ""}
                onChange={handleInputChange}
                className="w-full"
                required
                readOnly
              />
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.internshipstartdate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.internshipstartdate ? format(formData.internshipstartdate, "PPP") : <span>Internship Start Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.internshipstartdate}
                    onSelect={(newValue) => {
                      setFormData((prev) => ({ ...prev, internshipstartdate: newValue }));
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.internshipenddate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.internshipenddate ? format(formData.internshipenddate, "PPP") : <span>Internship End Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.internshipenddate}
                    onSelect={(newValue) => {
                      setFormData((prev) => ({ ...prev, internshipenddate: newValue }));
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <DialogFooter>
              <Button
                onClick={handleCloseDialog}
                className="bg-red-500 text-white hover:bg-red-600"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-blue-500 text-white hover:bg-blue-600"
              >
                Submit
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription id="edit-dialog-description">
              Update the details below to edit the student's information.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full"
                required
              />
              <Input
                placeholder="Email ID"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full"
                required
              />
              <Input
                placeholder="Phone Number"
                name="phoneNo"
                value={formData.phoneNo}
                onChange={handleInputChange}
                className="w-full"
                required
              />
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.internshipstartdate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.internshipstartdate ? format(formData.internshipstartdate, "PPP") : <span>Internship Start Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.internshipstartdate}
                    onSelect={(newValue) => {
                      setFormData((prev) => ({ ...prev, internshipstartdate: newValue }));
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.internshipenddate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.internshipenddate ? format(formData.internshipenddate, "PPP") : <span>Internship End Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.internshipenddate}
                    onSelect={(newValue) => {
                      setFormData((prev) => ({ ...prev, internshipenddate: newValue }));
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Input
                placeholder="Start Year"
                name="startYear"
                value={formData.startYear}
                onChange={handleInputChange}
                className="w-full"
                required
              />
              <Input
                placeholder="End Year"
                name="endYear"
                value={formData.endYear}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>
            <DialogFooter>
              <Button
                onClick={handleCloseEditDialog}
                className="bg-red-500 text-white hover:bg-red-600"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-blue-500 text-white hover:bg-blue-600"
              >
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="overflow-x-auto">
        <div
          className="max-h-[400px] overflow-y-auto"
          ref={tableRef}
          onScroll={handleScroll}
        >
          <table className="min-w-full bg-white border border-gray-200">
            <thead className="sticky top-0 bg-white z-10">
              <tr>
                {showDeleteMode && (
                  <th className="py-2 px-4 border-b">Select</th>
                )}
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
                <th className="py-2 px-4 border-b">Batch</th>
                <th className="py-2 px-4 border-b">Course</th>
                <th className="py-2 px-4 border-b">Internship</th>
                <th className="py-2 px-4 border-b">Internship Start Date</th>
                <th className="py-2 px-4 border-b">Internship End Date</th>
                <th className="py-2 px-4 border-b">Company</th>
                <th className="py-2 px-4 border-b">Skills</th>
                <th className="py-2 px-4 border-b">HR Round</th>
                <th className="py-2 px-4 border-b">Tech Round</th>
                <th className="py-2 px-4 border-b">Resume</th>
                <th className="py-2 px-4 border-b">HR Contact</th>
                <th className="py-2 px-4 border-b">Email ID</th>
                <th className="py-2 px-4 border-b">Phone Number</th>
                <th className="py-2 px-4 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td className="py-2 px-4 border-b" colSpan={showDeleteMode ? 16 : 15}>
                    No data available
                  </td>
                </tr>
              ) : (
                students.map((student, index) => (
                  <tr key={student._id || index}>
                    {showDeleteMode && (
                      <td className="py-2 px-4 border-b">
                        <input
                          type="checkbox"
                          checked={selectedStudents.has(student._id)}
                          onChange={() => handleCheckboxChange(student._id)}
                          className="h-4 w-4"
                        />
                      </td>
                    )}
                    <td className="py-2 px-4 border-b">{student.name || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.batch || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.courseName || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.alignedInternship || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.internshipstartdate || "N/A"}</td>
                    <td className="py-2 px-4 border-b">
                      <Button
                        onClick={() => handleEndDateButtonClick(student._id)}
                        disabled={!student._id || completedRows.has(student._id)}
                        className={`px-2 py-1 rounded ${
                          completedRows.has(student._id)
                            ? "bg-red-500 text-white hover:bg-red-600"
                            : "bg-green-500 text-white hover:bg-green-600"
                        } ${!student._id || completedRows.has(student._id) ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        {completedRows.has(student._id)
                          ? student.internshipenddate || "N/A"
                          : `Complete on ${student.internshipenddate || "N/A"}`}
                      </Button>
                    </td>
                    <td className="py-2 px-4 border-b">{student.companyName || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{Array.isArray(student.skills) ? student.skills.join(", ") : student.skills || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.hrRound || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.techRound || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.resume || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.hrContact || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.email || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.phoneNo || "N/A"}</td>
                    <td className="py-2 px-4 border-b">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(student)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(student._id)}>
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentOnboard;