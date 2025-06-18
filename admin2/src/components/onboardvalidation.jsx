import * as yup from "yup";

export const onboardSchema = yup.object().shape({
  name: yup
    .string()
    .matches(/^[A-Za-z\s]{3,30}$/, "Name must be 3-30 characters, letters and spaces only")
    .required("Name is required"),
  email: yup
    .string()
    .email("Invalid email format")
    .required("Email is required"),
  phoneNo: yup
    .string()
    .matches(/^[6-9]\d{9}$/, "Phone number must be a valid 10-digit Indian number starting with 6-9")
    .required("Phone number is required"),
  internshipstartdate: yup
    .date()
    .nullable()
    .required("Start Date is required")
    .typeError("Start Date must be a valid date"),
  internshipenddate: yup
    .date()
    .nullable()
    .required("End Date is required")
    .typeError("End Date must be a valid date")
    .min(yup.ref("internshipstartdate"), "End Date must be after Start Date"),
  startYear: yup
    .number()
    .min(2000, "Start Year must be between 2000 and 2030")
    .max(2030, "Start Year must be between 2000 and 2030")
    .required("Start Year is required")
    .typeError("Start Year must be a valid number"),
  endYear: yup
    .number()
    .min(2000, "End Year must be between 2000 and 2030")
    .max(2030, "End Year must be between 2000 and 2030")
    .moreThan(yup.ref("startYear"), "End Year must be greater than Start Year")
    .required("End Year is required")
    .typeError("End Year must be a valid number"),
});