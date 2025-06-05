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

const StudentOnboard = () => {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    startYear: "",
    endYear: "",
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

  // Handle form submission to save data to STUDENT_INTERN_DASHBOARD backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("Submitting form data:", formData);

      // Validate required fields
      if (!formData.name || !formData.email || !formData.phone || !formData.startYear || !formData.endYear) {
        return toast.error("Please fill in all required fields: Name, email, phone, start year, and end year.");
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

      // Validate startYear and endYear
      const startYearNum = parseInt(formData.startYear, 10);
      const endYearNum = parseInt(formData.endYear, 10);
      if (isNaN(startYearNum) || isNaN(endYearNum)) {
        return toast.error("Start Year and End Year must be valid numbers.");
      }
      if (startYearNum < 2000 || startYearNum > 2025) {
        return toast.error("Start Year must be between 2000 and 2025.");
      }
      if (endYearNum < 2000 || endYearNum > 2025) {
        return toast.error("End Year must be between 2000 and 2025.");
      }
      if (endYearNum <= startYearNum) {
        return toast.error("End Year must be greater than Start Year.");
      }

      // Fetch full student data from INTERNSHIP_RANVEER
      const fullStudentData = await fetchFullStudentData(formData.name);

      // Prepare data for submission, combining fetched data with user-provided startYear and endYear
      const submissionData = {
        ...fullStudentData,
        startYear: startYearNum,
        endYear: endYearNum,
      };

      console.log("Final submission data:", submissionData);

      const response = await axios.post(
        "http://localhost:5001/api/students",
        submissionData,
        { timeout: 10000 }
      );
      console.log("Response from backend:", response.data);
      setStudents([...students, response.data]);
      setFormData({
        name: "",
        email: "",
        phone: "",
        startYear: "",
        endYear: "",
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
        setStudents(response.data);
      } catch (error) {
        console.error("Error fetching students:", error.message);
        toast.error("Failed to fetch students.");
      }
    };
    fetchStudents();
  }, []);

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      name: "",
      email: "",
      phone: "",
      startYear: "",
      endYear: "",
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
              <TextField
                label="Course Start Year"
                name="startYear"
                value={formData.startYear || ""}
                onChange={handleInputChange}
                variant="outlined"
                fullWidth
                required
                type="number"
              />
              <TextField
                label="Course End Year"
                name="endYear"
                value={formData.endYear || ""}
                onChange={handleInputChange}
                variant="outlined"
                fullWidth
                required
                type="number"
              />
            </div>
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
              <th className="py-2 px-4 border-b">Course Start Year</th>
              <th className="py-2 px-4 border-b">Course End Year</th>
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
                <tr key={index}>
                  <td className="py-2 px-4 border-b">{student.name || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.email || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.phone || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.startYear || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.endYear || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.batch || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.course || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.internship || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.company || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.skills.join(", ") || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.hrRound || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.techRound || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.resume ? <a href={student.resume}>Link</a> : undefined}</td>
                  <td className="py-2 px-4 border-b">{student.domain || "N/A"}</td>
                  <td className="py-2 px-4 border-b">{student.hrContact || "N/A"}</td>
                  <td></td>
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