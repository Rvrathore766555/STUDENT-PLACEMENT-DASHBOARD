import * as yup from "yup";

export const finialRecordValidationSchema = yup.object().shape({
  name: yup
    .string()
    .required("Name is required")
    .min(3, "Name must be at least 3 characters long")
    .max(30, "Name cannot exceed 30 characters")
    .matches(/^[A-Za-z\s]+$/, "Name can only contain letters and spaces"),
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format"),
  phoneNo: yup
    .string()
    .required("Phone number is required")
    .matches(/^[6-9]\d{9}$/, "Phone number must be a valid 10-digit Indian number starting with 6-9"),
  callResponse: yup
    .string()
    .required("Call response is required")
    .oneOf(
      ["Positive", "Negative", "Not Picked", "Not Interested"],
      "Call response must be one of: Positive, Negative, Not Picked, Not Interested"
    ),
  interviewCount: yup
    .number()
    .required("Interview count is required")
    .min(0, "Interview count must be a non-negative integer")
    .typeError("Interview count must be a number"),
  companyName: yup
    .string()
    .required("Company name is required")
    .oneOf(
      ["ASD Academy", "ASD Cyber Security"],
      "Company name must be one of: ASD Academy, ASD Cyber Security"
    ),
  batch: yup
    .string()
    .required("Batch name is required")
    .oneOf(
      ["1-Year Diploma", "Specialization"],
      "Batch name must be one of: 1-Year Diploma, Specialization"
    ),
  date: yup
    .string()
    .required("Date is required")
    .matches(
      /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-\d{4}$/,
      "Date must be in DD-MM-YYYY format (e.g., 24-06-2025)"
    ),
  remark: yup
    .string()
    .max(500, "Remark cannot exceed 500 characters")
    .optional(),
});