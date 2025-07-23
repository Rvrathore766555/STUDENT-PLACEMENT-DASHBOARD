import React, { useState, useRef, useEffect } from "react";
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

const InternshipForm = ({ onSubmitSuccess, editInternshipId, initialData, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");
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
  const [hrCountryCode, setHrCountryCode] = useState("+91");
  const [errors, setErrors] = useState({});
  const [countryCodes, setCountryCodes] = useState([]);

  useEffect(() => {
    const fetchCountryCodes = async () => {
      try {
        const response = await axios.get("https://restcountries.com/v3.1/all?fields=name,idd");
        const countries = [];
        const seenCodes = new Set();

        response.data.forEach((country) => {
          const rootCode = country.idd.root || "";
          const suffixes = country.idd.suffixes || [""];
          suffixes.forEach((suffix) => {
            const code = rootCode + suffix;
            if (code && code !== "+00") {
              const countryName = country.name.common;
              const uniqueKey = `${code}-${countryName}`;
              if (!seenCodes.has(uniqueKey)) {
                seenCodes.add(uniqueKey);
                countries.push({
                  code,
                  country: countryName,
                  phoneLength:
                    code === "+91" ? 10 :
                    code === "+1" ? 10 :
                    code === "+44" ? 10 :
                    code === "+61" ? 9 :
                    code === "+81" ? 10 :
                    code === "+86" ? 11 :
                    code === "+33" ? 9 :
                    code === "+49" ? 10 :
                    code === "+55" ? 11 :
                    code === "+47" ? 8 :
                    code === "+64" ? 9 :
                    code === "+262" ? 9 :
                    code === "+590" ? 9 :
                    code === "+500" ? 5 :
                    code === "+268" ? 8 :
                    10,
                  pattern:
                    code === "+91" ? /^[6-9]\d{9}$/ :
                    code === "+1" ? /^\d{10}$/ :
                    code === "+44" ? /^\d{10}$/ :
                    code === "+61" ? /^\d{9}$/ :
                    code === "+81" ? /^\d{10}$/ :
                    code === "+86" ? /^\d{11}$/ :
                    code === "+33" ? /^\d{9}$/ :
                    code === "+49" ? /^\d{10}$/ :
                    code === "+55" ? /^\d{11}$/ :
                    code === "+47" ? /^\d{8}$/ :
                    code === "+64" ? /^\d{9}$/ :
                    code === "+262" ? /^\d{9}$/ :
                    code === "+590" ? /^\d{9}$/ :
                    code === "+500" ? /^\d{5}$/ :
                    code === "+268" ? /^\d{8}$/ :
                    /^\d{9,11}$/,
                });
              }
            }
          });
        });

        countries.sort((a, b) => a.country.localeCompare(b.country));
        const indiaIndex = countries.findIndex((c) => c.code === "+91");
        if (indiaIndex !== -1) {
          const india = countries.splice(indiaIndex, 1)[0];
          countries.unshift(india);
        }

        setCountryCodes(countries);
        setPhoneCountryCode("+91");
        setHrCountryCode("+91");
      } catch (error) {
        console.error("Error fetching countries:", error);
        toast.error("Failed to load country codes. Using fallback list.");
        setCountryCodes([
          { code: "+91", country: "India", phoneLength: 10, pattern: /^[6-9]\d{9}$/ },
          { code: "+1", country: "United States", phoneLength: 10, pattern: /^\d{10}$/ },
          { code: "+44", country: "United Kingdom", phoneLength: 10, pattern: /^\d{10}$/ },
          { code: "+47", country: "Norway", phoneLength: 8, pattern: /^\d{8}$/ },
          { code: "+64", country: "New Zealand", phoneLength: 9, pattern: /^\d{9}$/ },
          { code: "+262", country: "Réunion", phoneLength: 9, pattern: /^\d{9}$/ },
          { code: "+262", country: "Mayotte", phoneLength: 9, pattern: /^\d{9}$/ },
          { code: "+590", country: "Guadeloupe", phoneLength: 9, pattern: /^\d{9}$/ },
          { code: "+590", country: "Martinique", phoneLength: 9, pattern: /^\d{9}$/ },
          { code: "+500", country: "Falkland Islands", phoneLength: 5, pattern: /^\d{5}$/ },
          { code: "+268", country: "Eswatini", phoneLength: 8, pattern: /^\d{8}$/ },
        ]);
        setPhoneCountryCode("+91");
        setHrCountryCode("+91");
      }
    };
    fetchCountryCodes();
  }, []);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setEmail(initialData.email || "");
      setPhoneNo(initialData.phoneNo || "");
      setPhoneCountryCode(initialData.phoneCountryCode || "+91");
      setBatch(initialData.batch ? new Date(initialData.batch, 0, 1) : null);
      setStartYear(initialData.startYear ? new Date(initialData.startYear, 0, 1) : null);
      setEndYear(initialData.endYear ? new Date(initialData.endYear, 0, 1) : null);
      setCourseName(initialData.courseName || "");
      setSkills(initialData.skills || []);
      setHrRound(initialData.hrRound || "");
      setTechRound(initialData.techRound || "");
      setAlignedInternship(initialData.alignedInternship || "");
      setCompanyName(initialData.companyName || "");
      setDomain(initialData.domain || "");
      setHrContact(initialData.hrContact || "");
      setHrCountryCode(initialData.hrCountryCode || "+91");
    }
  }, [initialData, countryCodes]);

  const sanitizeInput = (input) => {
    return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  };

  const validatePhoneNumber = (number, countryCode) => {
    const selectedCountry = countryCodes.find((c) => c.code === countryCode) || {
      phoneLength: 10,
      country: "Unknown",
      pattern: /^\d{9,11}$/,
    };
    return number.length === selectedCountry.phoneLength && selectedCountry.pattern.test(number);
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
      setErrors((prev) => ({ ...prev, customSkill: "Please enter a skill" }));
      return;
    }
    if (!/^[A-Za-z\s.]{1,50}$/.test(sanitizedCustomSkill)) {
      setErrors((prev) => ({ ...prev, customSkill: "Skill must be 1-50 characters long and contain only letters, spaces, and dots" }));
      return;
    }
    if (skills.includes(sanitizedCustomSkill)) {
      setErrors((prev) => ({ ...prev, customSkill: "Skill already selected" }));
      return;
    }
    setSkills([...skills, sanitizedCustomSkill]);
    setCustomSkill("");
    setShowCustomSkillInput(false);
    setErrors((prev) => ({ ...prev, customSkill: "" }));
  };

  const handleAddCustomInternship = () => {
    const sanitizedCustomInternship = sanitizeInput(customInternship.trim());
    if (!sanitizedCustomInternship) {
      setErrors((prev) => ({ ...prev, customInternship: "Please enter an internship" }));
      return;
    }
    if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedCustomInternship)) {
      setErrors((prev) => ({ ...prev, customInternship: "Internship must be 3-64 characters long and contain only letters and spaces" }));
      return;
    }
    if (alignedInternship === sanitizedCustomInternship) {
      setErrors((prev) => ({ ...prev, customInternship: "Internship already selected" }));
      return;
    }
    setAlignedInternship(sanitizedCustomInternship);
    setCustomInternship("");
    setShowCustomInternshipInput(false);
    setErrors((prev) => ({ ...prev, customInternship: "" }));
  };

  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setErrors((prev) => ({ ...prev, resume: "Only PDF files are allowed" }));
        e.target.value = null;
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, resume: "File size should not exceed 10MB" }));
        e.target.value = null;
        return;
      }
      setResume(file);
      setErrors((prev) => ({ ...prev, resume: "" }));
    }
  };

  const validateStep = async () => {
    let stepErrors = {};

    if (currentStep === 1) {
      const sanitizedName = sanitizeInput(name.trim());
      const sanitizedEmail = sanitizeInput(email.trim());
      const sanitizedPhoneNo = sanitizeInput(phoneNo.trim());
      const sanitizedCourseName = sanitizeInput(courseName.trim());
      const selectedCountry = countryCodes.find((c) => c.code === phoneCountryCode) || {
        phoneLength: 10,
        country: "Unknown",
        pattern: /^\d{9,11}$/,
      };

      if (!sanitizedName) {
        stepErrors.name = "Name is required";
      } else if (!/^[A-Za-z\s]+$/.test(sanitizedName)) {
        stepErrors.name = "Name can only contain letters and spaces";
      } else if (sanitizedName.length < 3 || sanitizedName.length > 30) {
        stepErrors.name = "Name must be 3-30 characters long";
      }

      if (!sanitizedEmail) {
        stepErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sanitizedEmail)) {
        stepErrors.email = "Invalid email format";
      }

      if (!sanitizedPhoneNo) {
        stepErrors.phoneNo = "Phone number is required";
      } else if (!validatePhoneNumber(sanitizedPhoneNo, phoneCountryCode)) {
        stepErrors.phoneNo = `Phone number must be ${selectedCountry.phoneLength} digits and valid for ${selectedCountry.country} (e.g., ${selectedCountry.code} format)`;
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

      if (skills.length === 0) {
        stepErrors.skills = "At least one skill is required";
      } else if (!skills.every((skill) => /^[A-Za-z\s.]{1,50}$/.test(sanitizeInput(skill)))) {
        stepErrors.skills = "Each skill must be 1-50 characters long and contain only letters, spaces, and dots";
      }
    } else if (currentStep === 2) {
      if (!resume && !initialData?.resume) {
        stepErrors.resume = "Resume is required";
      }
    } else if (currentStep === 3) {
      if (!hrRound) {
        stepErrors.hrRound = "HR Round is required";
      } else if (!["Yes", "No"].includes(hrRound)) {
        stepErrors.hrRound = "HR Round must be 'Yes' or 'No'";
      }
      if (!techRound) {
        stepErrors.techRound = "Technical Round is required";
      } else if (!["Yes", "No"].includes(techRound)) {
        stepErrors.techRound = "Technical Round must be 'Yes' or 'No'";
      }
    } else if (currentStep === 4) {
      const sanitizedAlignedInternship = sanitizeInput(alignedInternship.trim());
      const sanitizedCompanyName = sanitizeInput(companyName.trim());
      const sanitizedDomain = sanitizeInput(domain.trim());
      const sanitizedHrContact = sanitizeInput(hrContact.trim());
      const selectedHrCountry =
        countryCodes.find((c) => c.code === hrCountryCode) || {
          phoneLength: 10,
          country: "Unknown",
          pattern: /^\d{9,11}$/,
        };

      if (!sanitizedAlignedInternship) {
        stepErrors.alignedInternship = "Internship is required";
      } else if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedAlignedInternship)) {
        stepErrors.alignedInternship = "Internship must be 3-64 characters long and contain only letters and spaces";
      }

      if (!sanitizedCompanyName) {
        stepErrors.companyName = "Company name is required";
      } else if (!/^[A-Za-z\s]{3,30}$/.test(sanitizedCompanyName)) {
        stepErrors.companyName = "Company name must be 3-30 characters long and contain only letters and spaces";
      }

      if (!sanitizedDomain) {
        stepErrors.domain = "Domain is required";
      } else if (!/^[A-Za-z\s]{3,64}$/.test(sanitizedDomain)) {
        stepErrors.domain = "Domain must be 3-64 characters long and contain only letters and spaces";
      }

      if (sanitizedHrContact) {
        if (!validatePhoneNumber(sanitizedHrContact, hrCountryCode)) {
          stepErrors.hrContact = `HR contact must be ${selectedHrCountry.phoneLength} digits and valid for ${selectedHrCountry.country} (e.g., ${selectedHrCountry.code} format)`;
        }
      }
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = async () => {
    if (await validateStep()) {
      setCurrentStep(currentStep + 1);
    }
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
    setPhoneCountryCode("+91");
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
    setHrCountryCode("+91");
    setErrors({});
    setCurrentStep(1);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  const checkServerStatus = async () => {
    try {
      await axios.get(`${import.meta.env.VITE_API_BASE_URL}/internships`, { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(await validateStep())) {
      toast.error("Please fix the errors in the form.");
      return;
    }

    const formData = new FormData();
    formData.append("name", sanitizeInput(name.trim()));
    formData.append("email", sanitizeInput(email.trim()));
    formData.append("phoneNo", sanitizeInput(phoneNo.trim()));
    formData.append("phoneCountryCode", phoneCountryCode);
    formData.append("batch", batch ? batch.getFullYear().toString() : "");
    formData.append("startYear", startYear ? startYear.getFullYear().toString() : "");
    formData.append("endYear", endYear ? endYear.getFullYear().toString() : "");
    formData.append("courseName", sanitizeInput(courseName.trim()));
    formData.append("skills", JSON.stringify(skills.map((s) => sanitizeInput(s.trim()))));
    if (resume) {
      formData.append("resume", resume);
    }
    formData.append("hrRound", sanitizeInput(hrRound));
    formData.append("techRound", sanitizeInput(techRound));
    formData.append("alignedInternship", sanitizeInput(alignedInternship.trim()));
    formData.append("companyName", sanitizeInput(companyName.trim()));
    formData.append("domain", sanitizeInput(domain.trim()));
    if (hrContact) {
      formData.append("hrContact", sanitizeInput(hrContact.trim()));
      formData.append("hrCountryCode", hrCountryCode);
    }

    const maxRetries = 3;
    let attempt = 1;

    while (attempt <= maxRetries) {
      try {
        const isServerUp = await checkServerStatus();
        if (!isServerUp) {
          throw new Error("ERR_CONNECTION_REFUSED");
        }

        const url = editInternshipId
          ? `${import.meta.env.VITE_API_BASE_URL}/internships/${editInternshipId}`
          : `${import.meta.env.VITE_API_BASE_URL}/internships`;
        const method = editInternshipId ? "put" : "post";

        const response = await axios({
          method,
          url,
          data: formData,
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 15000,
        });

        toast.success(response.data.message || `Form ${editInternshipId ? "updated" : "submitted"} successfully!`);
        resetForm();
        if (onSubmitSuccess) {
          onSubmitSuccess(response.data);
        }
        return;
      } catch (error) {
        let errorMessage = `Failed to submit form. Attempt ${attempt} of ${maxRetries}.`;
        if (error.message === "ERR_CONNECTION_REFUSED" || error.code === "ERR_CONNECTION_REFUSED") {
          errorMessage = "Cannot connect to server. Please ensure the server is running on http://localhost:5000.";
        } else if (error.code === "ECONNRESET") {
          errorMessage = "Connection to server was reset. Please check if the server is running.";
        } else if (error.code === "ECONNREFUSED") {
          errorMessage = "Cannot connect to server. Please ensure the server is running on http://localhost:5000.";
        } else if (error.code === "ETIMEDOUT") {
          errorMessage = "Request timed out. The server may be overloaded or unavailable.";
        } else if (error.response?.data?.errors) {
          const serverErrors = error.response.data.errors.reduce(
            (acc, err) => ({
              ...acc,
              [err.param]: err.msg,
            }),
            {}
          );
          setErrors(serverErrors);
          errorMessage = serverErrors[Object.keys(serverErrors)[0]] || errorMessage;
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }

        console.error(`Submission error (attempt ${attempt}):`, error);
        if (attempt === maxRetries) {
          toast.error(errorMessage);
          return;
        }
        attempt++;
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
      }
    }
  };

  const stepIcons = [
    { icon: Book, label: "Personal" },
    { icon: Upload, label: "Resume" },
    { icon: Pencil, label: "Rounds" },
    { icon: Briefcase, label: "Internship" },
  ];

  return (
    <div className="bg-card rounded-xl shadow-lg border py-8 px-6 max-w-3xl mx-auto">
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
        {editInternshipId ? "Edit Internship Application" : "Internship Application Form"}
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

      <div className="space-y-6">
        <div className={currentStep === 1 ? "block" : "hidden"}>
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
              <div className="flex gap-3">
                <select
                  value={phoneCountryCode}
                  onChange={(e) => setPhoneCountryCode(e.target.value)}
                  className="h-10 w-24 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                >
                  {countryCodes.map(({ code, country }) => (
                    <option key={`${code}-${country}`} value={code}>
                      {code} ({country})
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={phoneNo}
                  onChange={(e) => setPhoneNo(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                  placeholder="Enter phone number"
                />
              </div>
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
                {[...initialSkillOptions, ...skills.filter((skill) => !initialSkillOptions.includes(skill))].map((skill) => (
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
                    placeholder="Enter custom skill (letters, spaces, and dots only)"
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
              {errors.customSkill && <p className="text-destructive text-sm mt-1">{errors.customSkill}</p>}
              {errors.skills && <p className="text-destructive text-sm mt-1">{errors.skills}</p>}
            </div>
          </div>
        </div>

        <div className={currentStep === 2 ? "block" : "hidden"}>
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
              {initialData?.resume && !resume && (
                <p className="mt-2 text-primary font-medium">{`Existing: ${sanitizeInput(initialData.resume.split('/').pop())}`}</p>
              )}
            </div>
          </div>
        </div>

        <div className={currentStep === 3 ? "block" : "hidden"}>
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

        <div className={currentStep === 4 ? "block" : "hidden"}>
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
                {[...initialInternshipOptions, alignedInternship && !initialInternshipOptions.includes(alignedInternship) ? alignedInternship : null]
                  .filter(Boolean)
                  .map((internship) => (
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
              {errors.customInternship && <p className="text-destructive text-sm mt-1">{errors.customInternship}</p>}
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
              <div className="flex gap-3">
                <select
                  value={hrCountryCode}
                  onChange={(e) => setHrCountryCode(e.target.value)}
                  className="h-10 w-24 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                >
                  {countryCodes.map(({ code, country }) => (
                    <option key={`${code}-${country}`} value={code}>
                      {code} ({country})
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={hrContact}
                  onChange={(e) => setHrContact(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                  placeholder="Enter HR contact"
                />
              </div>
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
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium transition-all duration-300 hover:bg-secondary/80"
              >
                Cancel
              </button>
            )}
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
                {editInternshipId ? "Update" : "Submit"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipForm;