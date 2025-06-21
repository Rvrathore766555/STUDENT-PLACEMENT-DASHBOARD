import { z } from "zod";

const placementSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters long").max(30, "Name cannot exceed 30 characters").regex(/^[A-Za-z\s]+$/, "Name can only contain letters and spaces"),
  email: z.string().email("Invalid email format"),
  phoneNo: z.string().regex(/^[6-9]\d{9}$/, "Phone number must be a valid 10-digit Indian number starting with 6-9"),
  batch: z.string().refine((val) => parseInt(val) >= 2000 && parseInt(val) <= 2030, {
    message: "Batch year must be between 2000 and 2030",
  }),
  startYear: z.string().refine((val) => parseInt(val) >= 2000 && parseInt(val) <= 2030, {
    message: "Start year must be between 2000 and 2030",
  }),
  endYear: z.string().refine((val) => parseInt(val) >= 2000 && parseInt(val) <= 2030, {
    message: "End year must be between 2000 and 2030",
  }),
  courseName: z.string().min(3, "Course name must be at least 3 characters long").max(64, "Course name cannot exceed 64 characters").regex(/^[A-Za-z\s]+$/, "Course name can only contain letters and spaces"),
  skills: z.string().refine(
    (val) => {
      const skills = val.split(",").map((s) => s.trim());
      return skills.every((skill) => /^[A-Za-z\s.]{1,50}$/.test(skill));
    },
    { message: "Each skill must be 1-50 characters long and contain only letters, spaces, and dots" }
  ),
  resume: z.string().nonempty("Resume is required"),
  hrRound: z.enum(["Yes", "No"], { errorMap: () => ({ message: "HR Round must be Yes or No" }) }),
  techRound: z.enum(["Yes", "No"], { errorMap: () => ({ message: "Technical Round must be Yes or No" }) }),
  alignedInternship: z.string().min(3, "Internship must be at least 3 characters long").max(64, "Internship cannot exceed 64 characters").regex(/^[A-Za-z\s]+$/, "Internship can only contain letters and spaces"),
  companyName: z.string().min(3, "Company name must be at least 3 characters long").max(30, "Company name cannot exceed 30 characters").regex(/^[A-Za-z\s]+$/, "Company name can only contain letters and spaces"),
  domain: z.string().min(3, "Domain must be at least 3 characters long").max(64, "Domain cannot exceed 64 characters").regex(/^[A-Za-z\s]+$/, "Domain can only contain letters and spaces"),
  hrContact: z.string().regex(/^[6-9]\d{9}$/, "HR contact must be a valid 10-digit Indian number starting with 6-9").optional(),
  internshipstartdate: z.string().regex(/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{ 4}$/, "Start date must be in DD/MM/YYYY format"),
  internshipenddate: z.string().regex(/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/, "End date must be in DD/MM/YYYY format"),
  internshipCompletionDate: z.string().regex(/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/, "Completion date must be in DD/MM/YYYY format"),
  performance: z.enum(["Good", "Excellent"], { errorMap: () => ({ message: "Performance rating must be Good or Excellent" }) }),
  projectsDone: z.string().refine(
    (val) => parseInt(val) >= 0 && parseInt(val) <= 50,
    { message: "Projects done must be between 0 and 50" }
  ),
}).superRefine(({ startYear, endYear, internshipstartdate, internshipenddate, internshipCompletionDate }, ctx) => {
  // Validate endYear > startYear
  if (startYear && endYear && parseInt(endYear) <= parseInt(startYear)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "End year must be after start year",
      path: ["endYear"],
    });
  }

  // Validate internshipenddate > internshipstartdate
  if (internshipstartdate && internshipenddate) {
    const [startDay, startMonth, startYear] = internshipstartdate.split("/").map(Number);
    const [endDay, endMonth, endYear] = internshipenddate.split("/").map(Number);
    const startDate = new Date(startYear, startMonth - 1, startDay);
    const endDate = new Date(endYear, endMonth - 1, endDay);
    if (endDate <= startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date must be after start date",
        path: ["internshipenddate"],
      });
    }
  }

  // Validate internshipCompletionDate >= internshipstartdate
  if (internshipstartdate && internshipCompletionDate) {
    const [startDay, startMonth, startYear] = internshipstartdate.split("/").map(Number);
    const [compDay, compMonth, compYear] = internshipCompletionDate.split("/").map(Number);
    const startDate = new Date(startYear, startMonth - 1, startDay);
    const completionDate = new Date(compYear, compMonth - 1, compDay);
    if (completionDate < startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Completion date must be on or after start date",
        path: ["internshipCompletionDate"],
      });
    }
  }
});

export { placementSchema };