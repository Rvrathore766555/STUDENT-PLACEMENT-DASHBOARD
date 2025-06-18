import * as yup from "yup";

export const schema = yup.object().shape({
  name: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, "Name can only contain letters and spaces")
    .min(3, "Name must be 3-30 characters long")
    .max(30, "Name must be 3-30 characters long")
    .required("Name is required"),
  email: yup
    .string()
    .email("Invalid email format")
    .required("Email is required"),
  phoneNo: yup
    .string()
    .matches(/^[6-9]\d{9}$/, "Phone number must be a valid 10-digit Indian number starting with 6-9")
    .required("Phone number is required"),
  batch: yup
    .number()
    .typeError("Batch year is required")
    .min(2000, "Batch year must be between 2000 and 2030")
    .max(2030, "Batch year must be between 2000 and 2030")
    .required("Batch year is required"),
  startYear: yup
    .number()
    .typeError("Start year is required")
    .min(2000, "Start year must be between 2000 and 2030")
    .max(2030, "Start year must be between 2000 and 2030")
    .required("Start year is required"),
  endYear: yup
    .number()
    .typeError("End year is required")
    .min(2000, "End year must be between 2000 and 2030")
    .max(2030, "End year must be between 2000 and 2030")
    .moreThan(yup.ref("startYear"), "End year must be after start year")
    .required("End year is required"),
  courseName: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, "Course name can only contain letters and spaces")
    .min(3, "Course name must be 3-64 characters long")
    .max(64, "Course name must be 3-64 characters long")
    .required("Course name is required"),
  skills: yup
    .string()
    .required("At least one skill is required")
    .test("skills-format", "Each skill must be 1-50 characters long and contain only letters and spaces", (value) => {
      if (!value) return false;
      const skills = value.split(",").map(skill => skill.trim()).filter(skill => skill.length > 0);
      if (skills.length === 0) return false;
      return skills.every(skill => /^[A-Za-z\s]{1,50}$/.test(skill));
    }),
  hrRound: yup
    .string()
    .oneOf(["Yes", "No"], "HR Round must be Yes or No")
    .required("HR Round must be Yes or No"),
  techRound: yup
    .string()
    .oneOf(["Yes", "No"], "Technical Round must be Yes or No")
    .required("Technical Round must be Yes or No"),
  alignedInternship: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, "Internship can only contain letters and spaces")
    .min(3, "Internship must be 3-64 characters long")
    .max(64, "Internship must be 3-64 characters long")
    .required("Internship is required"),
  companyName: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, "Company name can only contain letters and spaces")
    .min(3, "Company name must be 3-30 characters long")
    .max(30, "Company name must be 3-30 characters long")
    .required("Company name is required"),
  domain: yup
    .string()
    .matches(/^[A-Za-z\s]+$/, "Domain can only contain letters and spaces")
    .min(3, "Domain must be 3-64 characters long")
    .max(64, "Domain must be 3-64 characters long")
    .required("Domain is required"),
});