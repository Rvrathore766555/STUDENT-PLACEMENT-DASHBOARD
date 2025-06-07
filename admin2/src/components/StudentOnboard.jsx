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
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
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
    phone: "",
    internshipstartdate: null,
    internshipsenddate: null,
    batch: "",
    courseName: "",
    skills: [],
    resume: "",
    hrRound: "",
    techRound: "",
    alignedInternship: "",
    companyName: "",
    domain: "",
    hrContact: "",
  });
  const [nameOptions, setNameOptions] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [completedRows, setCompletedRows] = useState(new Set());
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const tableRef = useRef(null);

  const fetchNameSuggestions = async (query) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(query)}`
      );
      const names = [...new Set(response.data.map((item) => item.name))];
      setNameOptions(names);
    } catch (error) {
      console.error("Error fetching name suggestions from INTERNSHIP_RANVEER:", error);
      toast.error("Failed to fetch name suggestions.");
    }
  };

  const fetchStudentDetails = async (selectedName) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(selectedName)}`
      );
      const student = response.data.find((item) => item.name === selectedName);
      if (student) {
        setFormData((prevFormData) => ({
          ...prevFormData,
          name: student.name || "",
          email: student.email || "",
          phone: student.phoneNo || "",
        }));
      } else {
        toast.error("No matching student found.");
      }
    } catch (error) {
      console.error("Error fetching student details from INTERNSHIP_RANVEER:", error);
      toast.error("Failed to fetch student details.");
    }
  };

  const fetchFullStudentData = async (selectedName) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/internships?name=${encodeURIComponent(selectedName)}`
      );
      const student = response.data.find((item) => item.name === selectedName);
      if (student) {
        return {
          name: student.name || "",
          email: student.email || "",
          phone: student.phoneNo || "",
          batch: student.batch ? student.batch.toString() : "",
          course: student.courseName || "",
          skills: student.skills || [],
          resume: student.resume || "",
          hrRound: student.hrRound || "",
          techRound: statechnicalRound || "",
          internship: student.alignedInternship || "",
          company: student.companyName || "",
          domain: student.domain || "",
          hrContact: student.hrContact ? student.hrContact.toString() : "",
        };
      } else {
        throw new Error("No matching student found.");
      }
    } catch (error) {
      console.error("Error fetching full student data from INTERNSHIP_RANVEER:", error);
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
    if (value && value.length > 2) {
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
      phone: "",
    }));
    if (value) {
      fetchStudentDetails(value);
    }
  };

  const formatDate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "N/A";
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
      const response = await axios.get("http://localhost:5001/api/students", {
        timeout: 10000,
      });
      const parsedStudents = response.data.map((student) => ({
        ...student,
        internshipstartdate: parseDateString(student.internshipstartdate),
        internshipsenddate: parseDateString(student.internshipsenddate),
        internshipCompletionDate: student.internshipCompletionDate ? parseDateString(student.internshipCompletionDate) : null,
      }));
      // Sort by _id in descending order for LIFO behavior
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
      console.log("Submitting form data:", formData);

      if (
        !formData.name ||
        !formData.email ||
        !formData.phone ||
        !formData.internshipstartdate ||
        !formData.internshipsenddate
      ) {
        return toast.error(
          "Please fill in all required fields: Name, email, phone, start date, and end date."
        );
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        return toast.error("Invalid email format.");
      }

      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(formData.phone)) {
        return toast.error("Phone number must be exactly 10 digits.");
      }

      const internshipstartdateDate = formData.internshipstartdate;
      const internshipsenddateDate = formData.internshipsenddate;

      if (!(internshipstartdateDate instanceof Date) || isNaN(internshipstartdateDate)) {
        return toast.error("Start Date must be a valid date.");
      }
      if (!(internshipsenddateDate instanceof Date) || isNaN(internshipsenddateDate)) {
        return toast.error("End Date must be a valid date.");
      }

      if (internshipsenddateDate <= internshipstartdateDate) {
        return toast.error("End Date must be greater than Start Date.");
      }

      const internshipstartdateFormatted = `${String(internshipstartdateDate.getDate()).padStart(2, "0")}/${String(internshipstartdateDate.getMonth() + 1).padStart(2, "0")}/${internshipstartdateDate.getFullYear()}`;
      const internshipsenddateFormatted = `${String(internshipsenddateDate.getDate()).padStart(2, "0")}/${String(internshipsenddateDate.getMonth() + 1).padStart(2, "0")}/${internshipstartdateDate.getFullYear()}`;

      const fullStudentData = await fetchFullStudentData(formData.name);

      const submissionData = {
        ...fullStudentData,
        internshipstartdate: internshipstartdateFormatted,
        internshipsenddate: internshipsenddateFormatted,
      };

      console.log("Final submission data:", submissionData);

      const response = await axios.post(
        "http://localhost:5001/api/students",
        submissionData,
        { timeout: 10000 }
      );
      console.log("Response from backend:", response.data);

      if (!response.data._id) {
        console.error("Backend response does not contain _id:", response.data);
        toast.error("Failed to onboard student: No ID returned from backend.");
        return;
      }

      setFormData({
        name: "",
        email: "",
        phone: "",
        internshipstartdate: null,
        internshipsenddate: null,
        batch: "",
        courseName: "",
        skills: [],
        resume: "",
        hrRound: "",
        techRound: "",
        alignedInternship: "",
        companyName: "",
        domain: "",
        hrContact: "",
      });
      toast.success("Student onboarded successfully!");
      setOpenDialog(false);

      await fetchStudents();
    } catch (error) {
      console.error("Error onboarding student:", error.response || error);
      const errorMessage =
        error.response?.data?.message === "Email already exists."
          ? "Email already exists in the database."
          : error.response?.data?.message || "Failed to onboard student.";
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleCompleteClick = async (studentId, index, student) => {
    try {
      if (!studentId) {
        throw new Error("Invalid student ID. Please reload the page or re-onboard the student.");
      }

      const today = new Date();
      const formattedToday = formatDate(today);

      const updateResponse = await axios.patch(
        `http://localhost:5001/api/students/${studentId}`,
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
        phone: student.phone || "",
        internshipstartdate: formatDate(student.internshipstartdate) === "N/A" ? "" : formatDate(student.internshipstartdate),
        internshipsenddate: formatDate(student.internshipsenddate) === "N/A" ? "" : formatDate(student.internshipsenddate),
        batch: student.batch || "",
        course: student.course || "",
        skills: Array.isArray(student.skills) ? student.skills : [],
        resume: student.resume || "",
        hrRound: student.hrRound || "",
        techRound: student.techRound || "",
        internship: student.internship || "",
        company: student.company || "",
        domain: student.domain || "",
        hrContact: student.hrContact || "",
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

  const handleEdit = (studentId) => {
    console.log(`Edit student with ID: ${studentId}`);
    toast.info("Edit functionality to be implemented.");
  };

  const handleDelete = (studentId) => {
    console.log(`Delete student with ID: ${studentId}`);
    toast.info("Delete functionality to be implemented.");
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      name: "",
      email: "",
      phone: "",
      internshipstartdate: null,
      internshipsenddate: null,
      batch: "",
      courseName: "",
      skills: [],
      resume: "",
      hrRound: "",
      techRound: "",
      alignedInternship: "",
      companyName: "",
      domain: "",
      hrContact: "",
    });
  };

  return (
    <div className="container mx-auto p-4">
      <ToastContainer position="top-center" autoClose={3000} />
      <h1 className="text-2xl font-bold mb-4 text-white">Student Onboarding</h1>

      <div className="flex justify-end mb-4">
        <Button
          onClick={handleOpenDialog}
          className="bg-blue-500 text-white hover:bg-blue-600"
        >
          Onboard Student
        </Button>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Onboard New Student</DialogTitle>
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
              />
              <Input
                placeholder="Phone Number"
                name="phone"
                value={formData.phone || ""}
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
                      !formData.internshipsenddate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.internshipsenddate ? format(formData.internshipsenddate, "PPP") : <span>Internship End Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.internshipsenddate}
                    onSelect={(newValue) => {
                      setFormData((prev) => ({ ...prev, internshipsenddate: newValue }));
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
                Onboard Student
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
                <th className="py-2 px-4 border-b">Email</th>
                <th className="py-2 px-4 border-b">Phone Number</th>
                <th className="py-2 px-4 border-b">Internship Start Date</th>
                <th className="py-2 px-4 border-b">Internship End Date</th>
                <th className="py-2 px-4 border-b">Batch</th>
                <th className="py-2 px-4 border-b">Course</th>
                <th className="py-2 px-4 border-b">Internship</th>
                <th className="py-2 px-4 border-b">Company</th>
                <th className="py-2 px-4 border-b">Skills</th>
                <th className="py-2 px-4 border-b">HR Round</th>
                <th className="py-2 px-4 border-b">Tech Round</th>
                <th className="py-2 px-4 border-b">Resume</th>
                <th className="py-2 px-4 border-b">Domain</th>
                <th className="py-2 px-4 border-b">HR Contact</th>
                <th className="py-2 px-4 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td className="py-2 px-4 border-b" colSpan="16">
                    No data available
                  </td>
                </tr>
              ) : (
                students.map((student, index) => (
                  <tr key={student._id || index}>
                    <td className="py-2 px-4 border-b">{student.name || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.email || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.phone || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{formatDate(student.internshipstartdate)}</td>
                    <td className="py-2 px-4 border-b">
                      <Button
                        onClick={() => handleCompleteClick(student._id, index, student)}
                        disabled={!student._id}
                        className={`px-2 py-1 rounded ${
                          completedRows.has(student._id)
                            ? "bg-red-500 text-white hover:bg-red-600"
                            : "bg-green-500 text-white hover:bg-green-600"
                        } ${!student._id ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        {completedRows.has(student._id)
                          ? formatDate(student.internshipCompletionDate)
                          : `Complete on ${formatDate(student.internshipsenddate)}`}
                      </Button>
                    </td>
                    <td className="py-2 px-4 border-b">{student.batch || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.course || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.internship || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.company || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.skills.join(", ") || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.hrRound || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.techRound || "N/A"}</td>
                    <td className="py-2 px-4 border-b">
                      {student.resume ? (
                        <a
                          href={`http://localhost:5001/${student.resume}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                        >
                          Link
                        </a>
                      ) : "N/A"}
                    </td>
                    <td className="py-2 px-4 border-b">{student.domain || "N/A"}</td>
                    <td className="py-2 px-4 border-b">{student.hrContact || "N/A"}</td>
                    <td className="py-2 px-4 border-b">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(student._id)}>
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