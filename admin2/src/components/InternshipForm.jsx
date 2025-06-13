import React, { useState, useRef } from "react";
import toast, { Toaster } from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import { PlusCircle, Book, Upload, Pencil, Briefcase } from "lucide-react";
import DOMPurify from "dompurify";

const initialSkillOptions = [
  "JavaScript",
  "Python",
  "React",
  "Node.js",
  "Machine Learning",
  "Data Science",
];

const initialInternshipOptions = [
  "Web Development Internship",
  "Data Science Internship",
  "AI Research Internship",
  "Marketing Internship",
];

const InternshipForm = ({ onSubmitSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [batch, setBatch] = useState(null);
  const [startYear, setStartYear] = useState(null);
  const [endYear, setEndYear] = useState(null);
  const [courseName, setCourseName] = useState("");
  const [skills, setSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState("");
  const [showCustomSkillInput, setShowCustomSkillInput] = useState(false);
  const [resume, setResume] = useState(null);
  const fileInputRef = useRef(null);
  const [hrRound, setHrRound] = useState("");
  const [techRound, setTechRound] = useState("");
  const [alignedInternship, setAlignedInternship] = useState("");
  const [customInternship, setCustomInternship] = useState("");
  const [showCustomInternshipInput, setShowCustomInternshipInput] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [domain, setDomain] = useState("");
  const [hrContact, setHrContact] = useState("");
  const [errors, setErrors] = useState({});
  const [skillOptions, setSkillOptions] = useState(initialSkillOptions);
  const [internshipOptions, setInternshipOptions] = useState(initialInternshipOptions);

  const sanitizeInput = (input) => {
    return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  };

  const toggleSkill = (skill) => {
    const sanitizedSkill = sanitizeInput(skill);
    setSkills((prevSkills) =>
      prevSkills.includes(sanitizedSkill)
        ? prevSkills.filter((s) => s !== sanitizedSkill)
        : [...prevSkills, sanitizedSkill]
    );
  };

  const handleAddCustomSkill = () => {
    const sanitizedCustomSkill = sanitizeInput(customSkill.trim());
    if (!sanitizedCustomSkill) {
      toast.error("Please enter a skill");
      return;
    }
    if (!/^[A-Za-z\s]{1,50}$/.test(sanitizedCustomSkill)) {
      toast.error("Skill must be 1-50 characters long and contain only letters and spaces");
      return;
    }
    if (skillOptions.includes(sanitizedCustomSkill)) {
      toast.error("Skill already exists");
      return;
    }
    setSkillOptions([...skillOptions, sanitizedCustomSkill]);
    setSkills([...skills, sanitizedCustomSkill]);
    setCustomSkill("");
    setShowCustomSkillInput(false);
  };

  const handleAddCustomInternship = () => {
    const sanitizedCustomInternship = sanitizeInput(customInternship.trim());
    if (!sanitizedCustomInternship) {
      toast.error("Please enter an internship");
      return;
    }
    if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedCustomInternship)) {
      toast.error("Internship must be 3-64 characters long and contain only letters and spaces");
      return;
    }
    if (internshipOptions.includes(sanitizedCustomInternship)) {
      toast.error("Internship already exists");
      return;
    }
    setInternshipOptions([...internshipOptions, sanitizedCustomInternship]);
    setAlignedInternship(sanitizedCustomInternship);
    setCustomInternship("");
    setShowCustomInternshipInput(false);
  };

  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast.error("Only PDF files are allowed.");
        e.target.value = null;
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size should not exceed 10MB.");
        e.target.value = null;
        return;
      }
      setResume(file);
    }
  };

  const handleNext = () => {
    let stepErrors = {};

    if (currentStep === 1) {
      const sanitizedName = sanitizeInput(name.trim());
      const sanitizedEmail = sanitizeInput(email.trim());
      const sanitizedPhoneNo = sanitizeInput(phoneNo.trim());
      const sanitizedCourseName = sanitizeInput(courseName.trim());

      if (!sanitizedName) {
        stepErrors.name = "Name is required";
      } else if (!/^[A-Za-z\s]+$/.test(sanitizedName)) {
        stepErrors.name = "Name can only contain letters and spaces";
      } else if (sanitizedName.length < 3 || sanitizedName.length > 50) {
        stepErrors.name = "Name must be 3-50 characters long";
      }

      if (!sanitizedEmail) {
        stepErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sanitizedEmail)) {
        stepErrors.email = "Invalid email format";
      }

      if (!sanitizedPhoneNo) {
        stepErrors.phoneNo = "Phone number is required";
      } else if (!/^\d{10}$/.test(sanitizedPhoneNo)) {
        stepErrors.phoneNo = "Phone number must be exactly 10 digits";
      }

      if (!batch) {
        stepErrors.batch = "Batch year is required";
      } else if (batch.getFullYear() < 2000 || batch.getFullYear() > 2030) {
        stepErrors.batch = "Batch year must be between 2000 and 2030";
      }

      if (!startYear) {
        stepErrors.startYear = "Start year is required";
      } else if (startYear.getFullYear() < 2000 || startYear.getFullYear() > 2030) {
        stepErrors.startYear = "Start year must be between 2000 and 2030";
      }

      if (!endYear) {
        stepErrors.endYear = "End year is required";
      } else if (endYear.getFullYear() < 2000 || endYear.getFullYear() > 2030) {
        stepErrors.endYear = "End year must be between 2000 and 2030";
      } else if (startYear && endYear.getFullYear() <= startYear.getFullYear()) {
        stepErrors.endYear = "End year must be after start year";
      }

      if (!sanitizedCourseName) {
        stepErrors.courseName = "Course name is required";
      } else if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedCourseName)) {
        stepErrors.courseName = "Course name must be 3-64 characters long and contain only letters and spaces";
      }

      if (skills.length === 0) stepErrors.skills = "Select at least one skill";
    } else if (currentStep === 2) {
      if (!resume) stepErrors.resume = "Please upload resume";
    } else if (currentStep === 3) {
      if (!hrRound) stepErrors.hrRound = "Select HR Round option";
      if (!techRound) stepErrors.techRound = "Select Technical Round option";
    } else if (currentStep === 4) {
      if (!alignedInternship) stepErrors.alignedInternship = "Select an internship";
      const sanitizedCompanyName = sanitizeInput(companyName.trim());
      const sanitizedDomain = sanitizeInput(domain.trim());
      const sanitizedHrContact = sanitizeInput(hrContact.trim());

      if (!sanitizedCompanyName) {
        stepErrors.companyName = "Company name is required";
      } else if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedCompanyName)) {
        stepErrors.companyName = "Company name must be 3-64 characters long and contain only letters and spaces";
      }
      if (!sanitizedDomain) {
        stepErrors.domain = "Domain is required";
      } else if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedDomain)) {
        stepErrors.domain = "Domain must be 3-64 characters long and contain only letters and spaces";
      }
      if (sanitizedHrContact && !/^\d{10}$/.test(sanitizedHrContact)) {
        stepErrors.hrContact = "HR contact must be exactly 10 digits";
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setErrors({});
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setErrors({});
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhoneNo("");
    setBatch(null);
    setStartYear(null);
    setEndYear(null);
    setCourseName("");
    setSkills([]);
    setCustomSkill("");
    setShowCustomSkillInput(false);
    setResume(null);
    setHrRound("");
    setTechRound("");
    setAlignedInternship("");
    setCustomInternship("");
    setShowCustomInternshipInput(false);
    setCompanyName("");
    setDomain("");
    setHrContact("");
    setErrors({});
    setCurrentStep(1);
    setSkillOptions(initialSkillOptions);
    setInternshipOptions(initialInternshipOptions);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let stepErrors = {};
    const sanitizedAlignedInternship = sanitizeInput(alignedInternship.trim());
    const sanitizedCompanyName = sanitizeInput(companyName.trim());
    const sanitizedDomain = sanitizeInput(domain.trim());
    const sanitizedHrContact = sanitizeInput(hrContact.trim());

    if (!sanitizedAlignedInternship) stepErrors.alignedInternship = "Select an internship";
    if (!sanitizedCompanyName) stepErrors.companyName = "Company name is required";
    if (!sanitizedDomain) stepErrors.domain = "Domain is required";
    if (sanitizedHrContact && !/^\d{10}$/.test(sanitizedHrContact)) stepErrors.hrContact = "HR contact must be exactly 10 digits";
    if (!resume) stepErrors.resume = "Resume is required";

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const formData = new FormData();
    formData.append("name", sanitizeInput(name.trim()));
    formData.append("email", sanitizeInput(email.trim()));
    formData.append("phoneNo", sanitizeInput(phoneNo.trim()));
    formData.append("batch", batch ? batch.getFullYear().toString() : "");
    formData.append("startYear", startYear ? startYear.getFullYear().toString() : "");
    formData.append("endYear", endYear ? endYear.getFullYear().toString() : "");
    formData.append("courseName", sanitizeInput(courseName.trim()));
    formData.append("skills", JSON.stringify(skills.map((s) => sanitizeInput(s))));
    formData.append("resume", resume);
    formData.append("hrRound", sanitizeInput(hrRound));
    formData.append("techRound", sanitizeInput(techRound));
    formData.append("alignedInternship", sanitizedAlignedInternship);
    formData.append("companyName", sanitizedCompanyName);
    formData.append("domain", sanitizedDomain);
    if (sanitizedHrContact) formData.append("hrContact", sanitizedHrContact);

    try {
      const response = await axios.post("http://localhost:5000/api/internships", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success(response.data.message || "Form submitted successfully!");
      resetForm();
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      console.error("Submission error:", error.message);
      toast.error("Failed to submit form. Please try again.");
    }
  };

  const stepIcons = [
    { icon: Book, label: "Personal" },
    { icon: Upload, label: "Resume" },
    { icon: Pencil, label: "Rounds" },
    { icon: Briefcase, label: "Internship" },
  ];

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border py-4">
      <Toaster
        toastOptions={{
          success: {
            style: {
              background: "#16a34a",
              color: "#ffffff",
              borderRadius: "8px",
              padding: "12px 16px",
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              fontWeight: "500",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              border: "1px solid #15803d",
            },
            iconTheme: {
              primary: "#ffffff",
              secondary: "#16a34a",
            },
          },
          error: {
            style: {
              background: "#dc2626",
              color: "#ffffff",
              borderRadius: "8px",
              padding: "12px 16px",
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              fontWeight: "500",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              border: "1px solid #b91c1c",
            },
            iconTheme: {
              primary: "#ffffff",
              secondary: "#dc2626",
            },
          },
        }}
      />

      <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
        Internship Application Form
      </h2>

      <div className="flex items-center justify-center mb-8 space-x-6">
        {stepIcons.map(({ icon: Icon, label }, index) => (
          <div key={index} className="flex flex-col items-center relative">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                currentStep === index + 1
                  ? "bg-primary text-primary-foreground"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span className="mt-2 text-xs font-medium text-foreground">{label}</span>
            {index < stepIcons.length - 1 && (
              <div
                className={`absolute top-5 left-10 w-8 h-1 transition-all duration-300 ${
                  currentStep > index + 1 ? "bg-primary" : "bg-gray-300"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="space-y-6 px-6">
        <div className={`transition-all duration-500 ${currentStep === 1 ? "block" : "hidden"}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Full Name:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter your full name"
              />
              {errors.name && <p className="text-destructive text-sm mt-1">{errors.name}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter your email"
              />
              {errors.email && <p className="text-destructive text-sm mt-1">{errors.email}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Phone No.:</label>
              <input
                type="tel"
                value={phoneNo}
                onChange={(e) => setPhoneNo(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter 10-digit phone number"
              />
              {errors.phoneNo && <p className="text-destructive text-sm mt-1">{errors.phoneNo}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Batch Year:</label>
              <DatePicker
                selected={batch}
                onChange={(date) => setBatch(date)}
                showYearPicker
                dateFormat="yyyy"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholderText="Select Year"
                minDate={new Date(2000, 0, 1)}
                maxDate={new Date(2030, 0, 1)}
              />
              {errors.batch && <p className="text-destructive text-sm mt-1">{errors.batch}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Course Start Year:</label>
              <DatePicker
                selected={startYear}
                onChange={(date) => setStartYear(date)}
                showYearPicker
                dateFormat="yyyy"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholderText="Select Year"
                minDate={new Date(2000, 0, 1)}
                maxDate={new Date(2030, 0, 1)}
              />
              {errors.startYear && <p className="text-destructive text-sm mt-1">{errors.startYear}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Course End Year:</label>
              <DatePicker
                selected={endYear}
                onChange={(date) => setEndYear(date)}
                showYearPicker
                dateFormat="yyyy"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholderText="Select Year"
                minDate={new Date(2000, 0, 1)}
                maxDate={new Date(2030, 0, 1)}
              />
              {errors.endYear && <p className="text-destructive text-sm mt-1">{errors.endYear}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Course Name:</label>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter course name"
              />
              {errors.courseName && <p className="text-destructive text-sm mt-1">{errors.courseName}</p>}
            </div>

            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-medium text-foreground mb-2">Technical Skills:</label>
              <div className="flex flex-wrap gap-3">
                {skillOptions.map((skill) => (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                      skills.includes(skill)
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {sanitizeInput(skill)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomSkillInput(!showCustomSkillInput)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium transition-all duration-300 flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" /> Add Skill
                </button>
              </div>
              {showCustomSkillInput && (
                <div className="mt-4 flex gap-3">
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                    placeholder="Enter custom skill (letters and spaces only)"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSkill}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium transition-all duration-300"
                  >
                    Submit Skill
                  </button>
                </div>
              )}
              {errors.skills && <p className="text-destructive text-sm mt-1">{errors.skills}</p>}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ${currentStep === 2 ? "block" : "hidden"}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-medium text-foreground mb-2">Upload Resume (PDF only, max 10MB):</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                ref={fileInputRef}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
              {errors.resume && <p className="text-destructive text-sm mt-1">{errors.resume}</p>}
              {resume && <p className="mt-2 text-primary font-medium">{`Uploaded: ${sanitizeInput(resume.name)}`}</p>}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ${currentStep === 3 ? "block" : "hidden"}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">HR Round:</label>
              <select
                value={hrRound}
                onChange={(e) => setHrRound(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
              >
                <option value="">Select HR Round</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              {errors.hrRound && <p className="text-destructive text-sm mt-1">{errors.hrRound}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Technical Round:</label>
              <select
                value={techRound}
                onChange={(e) => setTechRound(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
              >
                <option value="">Select Technical Round</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              {errors.techRound && <p className="text-destructive text-sm mt-1">{errors.techRound}</p>}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ${currentStep === 4 ? "block" : "hidden"}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Aligned Internship:</label>
              <select
                value={alignedInternship}
                onChange={(e) => {
                  if (e.target.value === "add_new") {
                    setShowCustomInternshipInput(true);
                    setAlignedInternship("");
                  } else {
                    setAlignedInternship(e.target.value);
                    setShowCustomInternshipInput(false);
                  }
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
              >
                <option value="">Select Internship</option>
                {internshipOptions.map((internship) => (
                  <option key={internship} value={internship}>
                    {sanitizeInput(internship)}
                  </option>
                ))}
                <option value="add_new">+ Add Internship</option>
              </select>
              {showCustomInternshipInput && (
                <div className="mt-4 flex gap-3">
                  <input
                    type="text"
                    value={customInternship}
                    onChange={(e) => setCustomInternship(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                    placeholder="Enter custom internship (letters and spaces only)"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomInternship}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium transition-all duration-300"
                  >
                    Submit Internship
                  </button>
                </div>
              )}
              {errors.alignedInternship && <p className="text-destructive text-sm mt-1">{errors.alignedInternship}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Company Name:</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter company name"
              />
              {errors.companyName && <p className="text-destructive text-sm mt-1">{errors.companyName}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">Domain:</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter domain"
              />
              {errors.domain && <p className="text-destructive text-sm mt-1">{errors.domain}</p>}
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-medium text-foreground mb-2">HR Contact (Optional):</label>
              <input
                type="text"
                value={hrContact}
                onChange={(e) => setHrContact(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                placeholder="Enter HR contact"
              />
              {errors.hrContact && <p className="text-destructive text-sm mt-1">{errors.hrContact}</p>}
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-8">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium transition-all duration-300 hover:bg-secondary/80"
            >
              Back
            </button>
          )}
          <div className="ml-auto flex gap-3">
            {currentStep < 4 && (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium transition-all duration-300 hover:bg-primary/90"
              >
                Next
              </button>
            )}
            {currentStep === 4 && (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium transition-all duration-300 hover:bg-primary/90"
              >
                Submit
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipForm;