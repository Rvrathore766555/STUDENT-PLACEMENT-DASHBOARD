import React, { useState, useEffect } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const StudentOnboard = () => {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    startYear: null,
    endYear: null,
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
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // Fetch name suggestions from INTERNSHIP_RANVEER backend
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

  // Fetch student data from INTERNSHIP_RANVEER backend and fill name, email, phone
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

  // Fetch full student data from INTERNSHIP_RANVEER for submission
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
          techRound: student.techRound || "",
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

  // Handle input change for form fields
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle name change for autocomplete input
  const handleNameChange = (event, value) => {
    setFormData({ ...formData, name: value || "" });
    if (value && value.length > 2) {
      fetchNameSuggestions(value);
    } else {
      setNameOptions([]);
    }
  };

  // Handle name selection from autocomplete
  const handleNameSelect = (event, value) => {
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

  // Format date for display (e.g., DD/MM/YYYY)
  const formatDate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Parse date string from DD/MM/YYYY to Date object for display
  const parseDateString = (dateString) => {
    if (!dateString || !/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(dateString)) return null;
    const [day, month, year] = dateString.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  // Handle form submission to save data to STUDENT_INTERN_DASHBOARD backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("Submitting form data:", formData);

      // Validate required fields
      if (
        !formData.name ||
        !formData.email ||
        !formData.phone ||
        !formData.startYear ||
        !formData.endYear
      ) {
        return toast.error(
          "Please fill in all required fields: Name, email, phone, start date, and end date."
        );
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        return toast.error("Invalid email format.");
      }

      // Validate phone number format (10 digits)
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(formData.phone)) {
        return toast.error("Phone number must be exactly 10 digits.");
      }

      // Validate startYear and endYear as Date objects
      const startYearDate = formData.startYear;
      const endYearDate = formData.endYear;

      if (!(startYearDate instanceof Date) || isNaN(startYearDate)) {
        return toast.error("Start Date must be a valid date.");
      }
      if (!(endYearDate instanceof Date) || isNaN(endYearDate)) {
        return toast.error("End Date must be a valid date.");
      }

      // Check if endYearDate is greater than startYearDate
      if (endYearDate <= startYearDate) {
        return toast.error("End Date must be greater than Start Date.");
      }

      // Format dates to DD/MM/YYYY for submission
      const startYearFormatted = `${String(startYearDate.getDate()).padStart(2, "0")}/${String(startYearDate.getMonth() + 1).padStart(2, "0")}/${startYearDate.getFullYear()}`;
      const endYearFormatted = `${String(endYearDate.getDate()).padStart(2, "0")}/${String(endYearDate.getMonth() + 1).padStart(2, "0")}/${endYearDate.getFullYear()}`;

      // Fetch full student data from INTERNSHIP_RANVEER
      const fullStudentData = await fetchFullStudentData(formData.name);

      // Prepare data for submission, combining fetched data with formatted dates
      const submissionData = {
        ...fullStudentData,
        startYear: startYearFormatted,
        endYear: endYearFormatted,
      };

      console.log("Final submission data:", submissionData);

      const response = await axios.post(
        "http://localhost:5001/api/students",
        submissionData,
        { timeout: 10000 }
      );
      console.log("Response from backend:", response.data);

      // Add formatted dates as Date objects for display
      const newStudent = {
        ...response.data,
        startYear: parseDateString(response.data.startYear),
        endYear: parseDateString(response.data.endYear),
        internshipCompletionDate: response.data.internshipCompletionDate ? parseDateString(response.data.internshipCompletionDate) : null,
      };

      // Add new student to the start of the array for last-in-first display
      setStudents([newStudent, ...students]);
      setFormData({
        name: "",
        email: "",
        phone: "",
        startYear: null,
        endYear: null,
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
    } catch (error) {
      console.error("Error onboarding student:", error.response || error);
      const errorMessage =
        error.response?.data?.message === "Email already exists."
          ? "Email already exists in the database."
          : error.response?.data?.message || "Failed to onboard student.";
      toast.error(errorMessage);
    }
  };

  // Fetch existing students from STUDENT_INTERN_DASHBOARD
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get("http://localhost:5001/api/students", {
          timeout: 10000,
        });
        // Convert string dates to Date objects for display and reverse for last-in-first
        const parsedStudents = response.data.map((student) => ({
          ...student,
          startYear: parseDateString(student.startYear),
          endYear: parseDateString(student.endYear),
          internshipCompletionDate: student.internshipCompletionDate ? parseDateString(student.internshipCompletionDate) : null,
        })).reverse();
        setStudents(parsedStudents);
      } catch (error) {
        console.error("Error fetching students:", error.message);
        toast.error("Failed to fetch students.");
      }
    };
    fetchStudents();
  }, []);

  // Handle button click to mark internship as completed
  const handleCompleteClick = async (studentId, index) => {
    try {
      const today = new Date();
      const formattedToday = formatDate(today);

      // Update backend with internship completion date
      const response = await axios.patch(
        `http://localhost:5001/api/students/${studentId}`,
        { internshipCompletionDate: formattedToday },
        { timeout: 10000 }
      );

      // Update local state to reflect the change
      setStudents((prevStudents) =>
        prevStudents.map((student, i) =>
          i === index
            ? { ...student, internshipCompletionDate: parseDateString(formattedToday) }
            : student
        )
      );
      toast.success("Internship completion date updated successfully!");
    } catch (error) {
      console.error("Error updating internship completion date:", error.response || error);
      toast.error("Failed to update internship completion date.");
    }
  };

  // Handle three-dot menu click
  const handleMenuClick = (event, studentId) => {
    setAnchorEl(event.currentTarget);
    setSelectedStudentId(studentId);
  };

  // Handle menu close
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedStudentId(null);
  };

  // Handle Edit button click (placeholder)
  const handleEdit = (studentId) => {
    console.log("Edit student with ID:", studentId);
    handleMenuClose();
    // Add edit functionality here (e.g., open a dialog with pre-filled form)
  };

  // Handle Delete button click (placeholder)
  const handleDelete = (studentId) => {
    console.log("Delete student with ID:", studentId);
    handleMenuClose();
    // Add delete functionality here (e.g., call API to delete student)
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
      startYear: null,
      endYear: null,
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
        <button
          onClick={handleOpenDialog}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Onboard Student
        </button>
      </div>

      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
        <DialogTitle>Onboard New Student</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Autocomplete
                  freeSolo
                  options={nameOptions}
                  onInputChange={handleNameChange}
                  onChange={handleNameSelect}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      variant="outlined"
                      fullWidth
                      required
                    />
                  )}
                />
                <TextField
                  label="Email ID"
                  name="email"
                  value={formData.email || ""}
                  onChange={handleInputChange}
                  variant="outlined"
                  fullWidth
                  required
                />
                <TextField
                  label="Phone Number"
                  name="phone"
                  value={formData.phone || ""}
                  onChange={handleInputChange}
                  variant="outlined"
                  fullWidth
                  required
                />
                <DatePicker
                  label="Course Start Date"
                  value={formData.startYear}
                  onChange={(newValue) => {
                    setFormData((prev) => ({ ...prev, startYear: newValue }));
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      variant: "outlined",
                    },
                  }}
                />
                <DatePicker
                  label="Course End Date"
                  value={formData.endYear}
                  onChange={(newValue) => {
                    setFormData((prev) => ({ ...prev, endYear: newValue }));
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      variant: "outlined",
                    },
                  }}
                />
              </div>
            </LocalizationProvider>
          </form>
        </DialogContent>
        <DialogActions>
          <button
            onClick={handleCloseDialog}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Onboard Student
          </button>
        </DialogActions>
      </Dialog>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">Name</th>
              <th className="py-2 px-4 border-b">Email</th>
              <th className="py-2 px-4 border-b">Phone Number</th>
              <th className="py-2 px-4 border-b">Course Start Date</th>
              <th className="py-2 px-4 border-b">Course End Date</th>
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
              <th className="py-2 px-4 border-b">Finish Internship</th>
              <th className="py-2 px-4 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td className="py-2 px-4 border-b" colSpan="17">
                  No data available
                </td>
              </tr>
            ) : (
              students.map((student, index) => (
                <tr key={index}>
                  <td className="py-2 px-4 border-b">{student.name || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.email || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.phone || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{formatDate(student.startYear)}</td>
                  <td className="py-2 px-4 border-b">{formatDate(student.endYear)}</td>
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
                        href={`http://localhost:5000/${student.resume}`}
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
                    <button
                      onClick={() => handleCompleteClick(student._id, index)}
                      className={`px-2 py-1 rounded ${
                        student.internshipCompletionDate
                          ? "bg-red-500 text-white hover:bg-red-600"
                          : "bg-green-500 text-white hover:bg-green-600"
                      }`}
                    >
                      {student.internshipCompletionDate
                        ? formatDate(student.internshipCompletionDate)
                        : `Complete on ${formatDate(student.endYear)}`}
                    </button>
                  </td>
                  <td className="py-2 px-4 border-b">
                    <IconButton
                      onClick={(event) => handleMenuClick(event, student._id)}
                      aria-label="more"
                      aria-controls={`menu-${student._id}`}
                      aria-haspopup="true"
                    >
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      id={`menu-${student._id}`}
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && selectedStudentId === student._id}
                      onClose={handleMenuClose}
                    >
                      <MenuItem onClick={() => handleEdit(student._id)}>Edit</MenuItem>
                      <MenuItem onClick={() => handleDelete(student._id)}>Delete</MenuItem>
                    </Menu>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentOnboard;