import { z } from "zod";

// Date validation regex
const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/;

// Phone number validation regex
const phoneRegex = /^[6-9]\d{9}$/;

// Year validation function
const validateYear = (year) => {
  const numYear = parseInt(year, 10);
  return numYear >= 2000 && numYear <= 2030;
};

// Skills validation function
const validateSkills = (skills) => {
  try {
    const skillArray = typeof skills === 'string' ? skills.split(",").map((skill) => skill.trim()) : skills;
    return Array.isArray(skillArray) && skillArray.every(skill => /^[A-Za-z\s.]{1,50}$/.test(skill));
  } catch (e) {
    return false;
  }
};

// Date comparison function
const validateDateOrder = (startDate, endDate) => {
  if (!startDate || !endDate || !dateRegex.test(startDate) || !dateRegex.test(endDate)) {
    return true;
  }
  const [startDay, startMonth, startYear] = startDate.split('/').map(Number);
  const [endDay, endMonth, endYear] = endDate.split('/').map(Number);
  const startDateObj = new Date(startYear, startMonth - 1, startDay);
  const endDateObj = new Date(endYear, endMonth - 1, endDay);
  const oneDayInMs = 24 * 60 * 60 * 1000;
  return endDateObj - startDateObj >= oneDayInMs;
};

// Completion date validation
const validateCompletionDate = (completionDate, startDate) => {
  if (!completionDate || !startDate || !dateRegex.test(completionDate) || !dateRegex.test(startDate)) {
    return true;
  }
  const [compDay, compMonth, compYear] = completionDate.split('/').map(Number);
  const [startDay, startMonth, startYear] = startDate.split('/').map(Number);
  const completionDateObj = new Date(compYear, compMonth - 1, compDay);
  const startDateObj = new Date(startYear, startMonth - 1, startDay);
  return completionDateObj >= startDateObj;
};

export const placementSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty("Name is required")
    .min(3, "Name must be at least 3 characters long")
    .max(30, "Name cannot exceed 30 characters")
    .regex(/^[A-Za-z\s]+$/, "Name can only contain letters and spaces"),
  email: z
    .string()
    .trim()
    .nonempty("Email is required")
    .email("Invalid email format"),
  phoneNo: z
    .string()
    .trim()
    .nonempty("Phone number is required")
    .regex(phoneRegex, "Phone number must be a valid 10-digit Indian number starting with 6-9"),
  batch: z
    .string()
    .nonempty("Batch year is required")
    .refine((val) => validateYear(val), "Batch year must be between 2000 and 2030")
    .transform((val) => parseInt(val, 10)),
  startYear: z
    .string()
    .nonempty("Start year is required")
    .refine((val) => validateYear(val), "Start year must be between 2000 and 2030")
    .transform((val) => parseInt(val, 10)),
  endYear: z
    .string()
    .nonempty("End year is required")
    .refine((val) => validateYear(val), "End year must be between 2000 and 2030")
    .transform((val) => parseInt(val, 10))
    .refine((val, ctx) => val > (ctx.parent.startYear || 0), "End year must be after start year"),
  courseName: z
    .string()
    .trim()
    .nonempty("Course name is required")
    .min(3, "Course name must be at least 3 characters long")
    .max(64, "Course name cannot exceed 64 characters")
    .regex(/^[A-Za-z\s]+$/, "Course name can only contain letters and spaces"),
  skills: z
    .string()
    .nonempty("At least one skill is required")
    .refine((val) => validateSkills(val), "Each skill must be 1-50 characters long and contain only letters, spaces, and dots")
    .transform((val) => val.split(",").map((skill) => skill.trim())),
  resume: z
    .string()
    .nonempty("Resume is required"),
  hrRound: z
    .string()
    .nonempty("HR Round is required")
    .refine((val) => ['Yes', 'No'].includes(val), "HR Round must be Yes or No"),
  techRound: z
    .string()
    .nonempty("Technical Round is required")
    .refine((val) => ['Yes', 'No'].includes(val), "Technical Round must be Yes or No"),
  alignedInternship: z
    .string()
    .trim()
    .nonempty("Internship is required")
    .min(3, "Internship must be at least 3 characters long")
    .max(64, "Internship cannot exceed 64 characters")
    .regex(/^[A-Za-z\s]+$/, "Internship can only contain letters and spaces"),
  companyName: z
    .string()
    .trim()
    .nonempty("Company name is required")
    .min(3, "Company name must be at least 3 characters long")
    .max(30, "Company name cannot exceed 30 characters")
    .regex(/^[A-Za-z\s]+$/, "Company name can only contain letters and spaces"),
  domain: z
    .string()
    .trim()
    .nonempty("Domain is required")
    .min(3, "Domain must be at least 3 characters long")
    .max(64, "Domain cannot exceed 64 characters")
    .regex(/^[A-Za-z\s]+$/, "Domain can only contain letters and spaces"),
  hrContact: z
    .string()
    .optional()
    .refine((val) => !val || phoneRegex.test(val), "HR contact must be a valid 10-digit Indian number starting with 6-9"),
  internshipstartdate: z
    .string()
    .nonempty("Internship start date is required")
    .regex(dateRegex, "Start date must be in DD/MM/YYYY format"),
  internshipenddate: z
    .string()
    .nonempty("Internship end date is required")
    .regex(dateRegex, "End date must be in DD/MM/YYYY format")
    .refine((val, ctx) => validateDateOrder(ctx.parent.internshipstartdate, val), "End date must be at least 1 day after the start date"),
  internshipCompletionDate: z
    .string()
    .nonempty("Internship completion date is required")
    .regex(dateRegex, "Completion date must be in DD/MM/YYYY format")
    .refine((val, ctx) => validateCompletionDate(val, ctx.parent.internshipstartdate), "Completion date must be on or after start date"),
  performance: z
    .string()
    .nonempty("Performance rating is required")
    .refine((val) => ['Good', 'Excellent'].includes(val), "Performance rating must be Good or Excellent"),
  projectsDone: z
    .string()
    .nonempty("Projects done is required")
    .transform((val) => parseInt(val, 10))
    .refine((val) => Number.isInteger(val) && val >= 0 && val <= 50, "Projects done must be an integer between 0 and 50"),
});