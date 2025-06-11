import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MoreVertical, Trash2, Edit, Eye } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Backend API base URL
const API_BASE_URL = "http://localhost:5000/api";

const PlacementDetails = () => {
  const [placements, setPlacements] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingPlacement, setEditingPlacement] = useState(null);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [companyNameOptions, setCompanyNameOptions] = useState([
    "ASD Academy",
    "ASD Cyber Security",
    "Add Company",
  ]);
  const [batchOptions, setBatchOptions] = useState([
    "1-Year Diploma",
    "Add Batch",
  ]);
  const [visibleColumns, setVisibleColumns] = useState({
    phoneNo: true,
    startYear: true,
    endYear: true,
    courseName: true,
    resume: true,
    hrRound: true,
    techRound: true,
    companyName: true,
    domain: true,
    hrContact: true,
    internshipstartdate: true,
    internshipenddate: true,
    internshipCompletionDate: true,
    projectsDone: true,
  });

  // React Hook Form for Create Form
  const createForm = useForm({
    defaultValues: {
      name: "",
      email: "",
      phoneNo: "",
      callResponse: "",
      interviewCount: 0,
      companyName: "",
      customCompanyName: "",
      batch: "",
      customBatch: "",
    },
  });

  // React Hook Form for Edit Form
  const editForm = useForm();

  // Fetch placements data from backend
  const fetchPlacements = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/placements`);
      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(`Failed to fetch placement data: ${errorData.error}`);
        } else {
          const text = await response.text();
          throw new Error(`Non-JSON response: ${text}`);
        }
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setPlacements(data.data);
      } else {
        throw new Error("Invalid data format from API");
      }
    } catch (err) {
      setError(err.message);
      console.error("Fetch Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  // Handle checkbox selection for bulk delete
  const handleRowSelect = (placementId) => {
    setSelectedRows((prev) =>
      prev.includes(placementId)
        ? prev.filter((id) => id !== placementId)
        : [...prev, placementId]
    );
  };

  // Handle select all checkboxes
  const handleSelectAll = () => {
    if (selectedRows.length === placements.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(placements.map((placement) => placement._id));
    }
  };

  // Perform bulk deletion
  const performBulkDelete = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/placements`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedRows }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to delete placements");
      toast.success(data.message || "Placements deleted successfully");
      setShowDeleteMode(false);
      setSelectedRows([]);
      fetchPlacements();
    } catch (err) {
      toast.error(err.message);
      console.error("Bulk Delete Error:", err.message);
    }
  };

  // Handle bulk deletion with confirmation toast
  const handleBulkDelete = () => {
    if (selectedRows.length === 0) {
      toast.error("Please select at least one row to delete");
      return;
    }
    toast.custom(
      (t) => (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 flex flex-col gap-2">
          <p className="text-gray-800 font-medium">
            Are you sure you want to delete {selectedRows.length} placement(s)?
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              onClick={() => {
                toast.dismiss(t.id);
                performBulkDelete();
              }}
              className="bg-red-500 hover:bg-red-600 text-white rounded-xl"
            >
              Confirm
            </Button>
            <Button
              onClick={() => toast.dismiss(t.id)}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl"
            >
              Cancel
            </Button>
          </div>
        </div>
      ),
      { duration: Infinity }
    );
  };

  // Perform single row deletion
  const performDelete = async (placementId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/placements/${placementId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to delete placement");
      toast.success(data.message || "Placement deleted successfully");
      fetchPlacements();
    } catch (err) {
      toast.error(err.message);
      console.error("Delete Error:", err.message);
    }
  };

  // Handle single row deletion with confirmation toast
  const handleDelete = (placementId) => {
    toast.custom(
      (t) => (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 flex flex-col gap-2">
          <p className="text-gray-800 font-medium">
            Are you sure you want to delete this placement?
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              onClick={() => {
                toast.dismiss(t.id);
                performDelete(placementId);
              }}
              className="bg-red-500 hover:bg-red-600 text-white rounded-xl"
            >
              Confirm
            </Button>
            <Button
              onClick={() => toast.dismiss(t.id)}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl"
            >
              Cancel
            </Button>
          </div>
        </div>
      ),
      { duration: Infinity }
    );
  };

  // Handle edit click - Set the placement to edit
  const handleEdit = (placement) => {
    setEditingPlacement(placement);
    editForm.reset({
      name: placement.name,
      email: placement.email,
      phoneNo: placement.phoneNo,
      batch: placement.batch,
      startYear: placement.startYear,
      endYear: placement.endYear,
      courseName: placement.courseName,
      skills: placement.skills.join(", "),
      resume: placement.resume,
      hrRound: placement.hrRound,
      techRound: placement.techRound,
      alignedInternship: placement.alignedInternship,
      companyName: placement.companyName,
      domain: placement.domain,
      hrContact: placement.hrContact || "",
      internshipstartdate: placement.internshipstartdate,
      internshipenddate: placement.internshipenddate,
      internshipCompletionDate: placement.internshipCompletionDate,
      performance: placement.performance,
      projectsDone: placement.projectsDone,
    });
    setIsCreateFormOpen(false);
  };

  // Handle update placement
  const handleUpdatePlacement = async (data) => {
    try {
      const updatedData = {
        ...data,
        skills: data.skills.split(",").map((skill) => skill.trim()),
        batch: parseInt(data.batch),
        startYear: parseInt(data.startYear),
        endYear: parseInt(data.endYear),
        projectsDone: parseInt(data.projectsDone),
      };
      const response = await fetch(`${API_BASE_URL}/placements/${editingPlacement._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to update placement");
      toast.success(result.message || "Placement updated successfully");
      setEditingPlacement(null);
      fetchPlacements();
    } catch (err) {
      toast.error(err.message);
      console.error("Update Error:", err.message);
    }
  };

  // Handle create status click
  const handleCreateStatus = () => {
    setIsCreateFormOpen(true);
    setEditingPlacement(null);
    createForm.reset();
    setNameSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle name input change for autocomplete
  const handleNameInputChange = (e) => {
    const value = e.target.value;
    createForm.setValue("name", value);
    createForm.setValue("email", "");
    createForm.setValue("phoneNo", "");
    if (value) {
      const filteredSuggestions = placements
        .filter((placement) =>
          placement.name.toLowerCase().includes(value.toLowerCase())
        )
        .map((placement) => placement.name);
      setNameSuggestions(filteredSuggestions);
      setShowSuggestions(true);
    } else {
      setNameSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Handle name selection from suggestions
  const handleNameSelect = (selectedName) => {
    const selectedPlacement = placements.find(
      (placement) => placement.name === selectedName
    );
    if (selectedPlacement) {
      createForm.setValue("name", selectedName);
      createForm.setValue("email", selectedPlacement.email);
      createForm.setValue("phoneNo", selectedPlacement.phoneNo);
    }
    setShowSuggestions(false);
  };

  // Handle adding custom company name
  const handleAddCompany = () => {
    const customCompanyName = createForm.getValues("customCompanyName").trim();
    if (!customCompanyName) {
      toast.error("Company name cannot be empty!");
      return;
    }
    setCompanyNameOptions((prev) => {
      if (!prev.includes(customCompanyName)) {
        return [...prev.filter((opt) => opt !== "Add Company"), customCompanyName, "Add Company"];
      }
      return prev;
    });
    createForm.setValue("companyName", customCompanyName);
    createForm.setValue("customCompanyName", "");
    toast.success("Company added!");
  };

  // Handle adding custom batch
  const handleAddBatch = () => {
    const customBatch = createForm.getValues("customBatch").trim();
    if (!customBatch) {
      toast.error("Batch name cannot be empty!");
      return;
    }
    setBatchOptions((prev) => {
      if (!prev.includes(customBatch)) {
        return [...prev.filter((opt) => opt !== "Add Batch"), customBatch, "Add Batch"];
      }
      return prev;
    });
    createForm.setValue("batch", customBatch);
    createForm.setValue("customBatch", "");
    toast.success("Batch added!");
  };

  // Handle create form submission
  const handleCreateSubmit = async (data) => {
    if (!data.name) {
      toast.error("Please select a name");
      return;
    }
    if (!data.callResponse) {
      toast.error("Please select a call response");
      return;
    }
    if (!data.companyName) {
      toast.error("Please select a company name");
      return;
    }
    if (data.companyName === "Add Company") {
      toast.error("Please add a company name before submitting");
      return;
    }
    if (!data.batch) {
      toast.error("Please select a batch");
      return;
    }
    if (data.batch === "Add Batch") {
      toast.error("Please add a batch before submitting");
      return;
    }
    if (data.interviewCount < 0) {
      toast.error("Interview count cannot be negative");
      return;
    }

    const finalData = {
      name: data.name,
      email: data.email,
      phoneNo: data.phoneNo,
      callResponse: data.callResponse,
      interviewCount: parseInt(data.interviewCount),
      companyName: data.companyName,
      batch: data.batch,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/finials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to create finial record");
      toast.success(result.message || "Finial record created successfully");
      setIsCreateFormOpen(false);
      createForm.reset();
      fetchPlacements();
    } catch (err) {
      toast.error(err.message);
      console.error("Create Finial Error:", err.message);
    }
  };

  // Handle column visibility toggle
  const handleColumnToggle = (column) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [column]: !prev[column],
    }));
  };

  // Handle select all columns
  const handleSelectAllColumns = () => {
    setVisibleColumns({
      phoneNo: true,
      startYear: true,
      endYear: true,
      courseName: true,
      resume: true,
      hrRound: true,
      techRound: true,
      companyName: true,
      domain: true,
      hrContact: true,
      internshipstartdate: true,
      internshipenddate: true,
      internshipCompletionDate: true,
      projectsDone: true,
    });
  };

  // Handle deselect all columns
  const handleDeselectAllColumns = () => {
    setVisibleColumns({
      phoneNo: false,
      startYear: false,
      endYear: false,
      courseName: false,
      resume: false,
      hrRound: false,
      techRound: false,
      companyName: false,
      domain: false,
      hrContact: false,
      internshipstartdate: false,
      internshipenddate: false,
      internshipCompletionDate: false,
      projectsDone: false,
    });
  };

  // Define all possible columns and mandatory columns
  const allColumns = [
    { key: "name", label: "Name", mandatory: true },
    { key: "email", label: "Email ID", mandatory: true },
    { key: "phoneNo", label: "Phone Number", mandatory: false },
    { key: "batch", label: "Batch", mandatory: true },
    { key: "startYear", label: "Start Year", mandatory: false },
    { key: "endYear", label: "End Year", mandatory: false },
    { key: "courseName", label: "Course", mandatory: false },
    { key: "skills", label: "Skills", mandatory: true },
    { key: "resume", label: "Resume", mandatory: false },
    { key: "hrRound", label: "HR Round", mandatory: false },
    { key: "techRound", label: "Tech Round", mandatory: false },
    { key: "alignedInternship", label: "Internship", mandatory: true },
    { key: "companyName", label: "Company", mandatory: false },
    { key: "domain", label: "Domain", mandatory: false },
    { key: "hrContact", label: "HR Contact", mandatory: false },
    { key: "internshipstartdate", label: "Internship Start Date", mandatory: false },
    { key: "internshipenddate", label: "Internship End Date", mandatory: false },
    { key: "internshipCompletionDate", label: "Internship Completion", mandatory: false },
    { key: "performance", label: "Performance", mandatory: true },
    { key: "projectsDone", label: "Projects Done", mandatory: false },
  ];

  // Filter columns to display based on mandatory status and user selection
  const displayedColumns = allColumns.filter(
    (col) => col.mandatory || visibleColumns[col.key]
  );

  // Check if all optional columns are selected
  const allOptionalSelected = allColumns
    .filter((col) => !col.mandatory)
    .every((col) => visibleColumns[col.key]);

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#fff",
            color: "#333",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "12px",
          },
        }}
      />
      {isCreateFormOpen && (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
              Create Placement Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="grid gap-4">
              <div className="grid gap-2 relative">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  {...createForm.register("name")}
                  onChange={handleNameInputChange}
                  className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="Type to search names..."
                  autoComplete="off"
                />
                {showSuggestions && nameSuggestions.length > 0 && (
                  <ul className="absolute z-10 bg-white border border-gray-300 rounded-md mt-1 w-full max-h-40 overflow-y-auto">
                    {nameSuggestions.map((name) => (
                      <li
                        key={name}
                        onClick={() => handleNameSelect(name)}
                        className="p-2 hover:bg-gray-100 cursor-pointer"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email (Auto-filled)</Label>
                <Input
                  id="email"
                  {...createForm.register("email")}
                  readOnly
                  className="border border-gray-300 rounded-md p-2 bg-gray-100"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phoneNo">Phone Number (Auto-filled)</Label>
                <Input
                  id="phoneNo"
                  {...createForm.register("phoneNo")}
                  readOnly
                  className="border border-gray-300 rounded-md p-2 bg-gray-100"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="callResponse">Status 1: Call Response</Label>
                <select
                  id="callResponse"
                  {...createForm.register("callResponse")}
                  className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Response</option>
                  <option value="Positive">Positive</option>
                  <option value="Negative">Negative</option>
                  <option value="Not Picked">Not Picked</option>
                  <option value="Not Interested">Not Interested</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="interviewCount">Status 2: Interview Count</Label>
                <Input
                  id="interviewCount"
                  type="number"
                  min="0"
                  {...createForm.register("interviewCount")}
                  className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="companyName">Status 3: Company Name</Label>
                <select
                  id="companyName"
                  {...createForm.register("companyName")}
                  className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Company select karo</option>
                  {companyNameOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {createForm.watch("companyName") === "Add Company" && (
                  <div className="mt-2 flex items-end gap-2">
                    <div className="flex-1">
                      <Label htmlFor="customCompanyName">New Company Name</Label>
                      <Input
                        id="customCompanyName"
                        {...createForm.register("customCompanyName")}
                        className="border border-gray-300 rounded-md p-2 mt-1 focus:ring-2 focus:ring-blue-500"
                        placeholder="New company name daalo"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCompany();
                          }
                        }}
                      />
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddCompany}
                      disabled={!createForm.watch("customCompanyName").trim()}
                      className="bg-green-500 hover:bg-green-600 text-white rounded-xl h-10 disabled:opacity-50"
                    >
                      Add
                    </Button>
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="batch">Batch</Label>
                <select
                  id="batch"
                  {...createForm.register("batch")}
                  className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Batch select karo</option>
                  {batchOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {createForm.watch("batch") === "Add Batch" && (
                  <div className="mt-2 flex items-end gap-2">
                    <div className="flex-1">
                      <Label htmlFor="customBatch">New Batch</Label>
                      <Input
                        id="customBatch"
                        {...createForm.register("customBatch")}
                        className="border border-gray-300 rounded-md p-2 mt-1 focus:ring-2 focus:ring-blue-500"
                        placeholder="New batch name daalo"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddBatch();
                          }
                        }}
                      />
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddBatch}
                      disabled={!createForm.watch("customBatch").trim()}
                      className="bg-green-500 hover:bg-green-600 text-white rounded-xl h-10 disabled:opacity-50"
                    >
                      Add
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  type="button"
                  onClick={() => {
                    setIsCreateFormOpen(false);
                    createForm.reset();
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
                >
                  Submit
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      {editingPlacement && (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
              Edit Placement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={editForm.handleSubmit(handleUpdatePlacement)} className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  {...editForm.register("name")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  {...editForm.register("email")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phoneNo">Phone Number</Label>
                <Input
                  id="phoneNo"
                  {...editForm.register("phoneNo")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="batch">Batch</Label>
                <Input
                  id="batch"
                  type="number"
                  {...editForm.register("batch")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="startYear">Start Year</Label>
                <Input
                  id="startYear"
                  type="number"
                  {...editForm.register("startYear")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="endYear">End Year</Label>
                <Input
                  id="endYear"
                  type="number"
                  {...editForm.register("endYear")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="courseName">Course Name</Label>
                <Input
                  id="courseName"
                  {...editForm.register("courseName")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  {...editForm.register("skills")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="resume">Resume URL</Label>
  <Input
    id="resume"
    {...editForm.register("resume")}
    className="mt-1"
  />
</div>
              <div>
                <Label htmlFor="hrRound">HR Round</Label>
                <Input
                  id="hrRound"
                  {...editForm.register("hrRound")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="techRound">Tech Round</Label>
                <Input
                  id="techRound"
                  {...editForm.register("techRound")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="alignedInternship">Aligned Internship</Label>
                <Input
                  id="alignedInternship"
                  {...editForm.register("alignedInternship")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  {...editForm.register("companyName")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  {...editForm.register("domain")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="hrContact">HR Contact</Label>
                <Input
                  id="hrContact"
                  {...editForm.register("hrContact")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="internshipstartdate">Internship Start Date</Label>
                <Input
                  id="internshipstartdate"
                  {...editForm.register("internshipstartdate")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="internshipenddate">Internship End Date</Label>
                <Input
                  id="internshipenddate"
                  {...editForm.register("internshipenddate")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="internshipCompletionDate">Internship Completion Date</Label>
                <Input
                  id="internshipCompletionDate"
                  {...editForm.register("internshipCompletionDate")}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="performance">Performance</Label>
                <select
                  id="performance"
                  {...editForm.register("performance")}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                >
                  <option value="Good">Good</option>
                  <option value="Excellent">Excellent</option>
                </select>
              </div>
              <div>
                <Label htmlFor="projectsDone">Projects Done</Label>
                <Input
                  id="projectsDone"
                  type="number"
                  {...editForm.register("projectsDone")}
                  className="mt-1"
                />
              </div>
              <div className="col-span-2 flex justify-end gap-2 mt-4">
                <Button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
                >
                  Save
                </Button>
                <Button
                  type="button"
                  onClick={() => setEditingPlacement(null)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      {!isCreateFormOpen && !editingPlacement && (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                Placement Details
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  onClick={handleCreateStatus}
                  className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-50 backdrop-blur-sm"
                >
                  Create Status
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-4 bg-white rounded-xl shadow-lg border border-gray-200">
                    <div className="grid gap-2">
                      <h3 className="text-sm font-semibold text-gray-800">Toggle Columns</h3>
                      <Button
                        variant="link"
                        className="text-sm text-blue-500 hover:text-blue-600 p-0 justify-start"
                        onClick={allOptionalSelected ? handleDeselectAllColumns : handleSelectAllColumns}
                      >
                        {allOptionalSelected ? "Deselect All" : "Select All"}
                      </Button>
                      {allColumns
                        .filter((col) => !col.mandatory)
                        .map((col) => (
                          <div key={col.key} className="flex items-center gap-2">
                            <Checkbox
                              id={col.key}
                              checked={visibleColumns[col.key]}
                              onCheckedChange={() => handleColumnToggle(col.key)}
                              className="border-gray-300"
                            />
                            <Label htmlFor={col.key} className="text-sm text-gray-700">
                              {col.label}
                            </Label>
                          </div>
                        ))}
                    </div>
                  </PopoverContent>
                </Popover>
                <Button
                  onClick={handleToggleDeleteMode}
                  className={`bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                    showDeleteMode
                      ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground"
                      : ""
                  }`}
                >
                  {showDeleteMode ? "Cancel Delete" : "Delete"}
                </Button>
                {showDeleteMode && (
                  <Button
                    onClick={handleBulkDelete}
                    className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-50 rounded-xl transition-all duration-200 ease-in-out-quart transform-backrop-blur-sm"
                    disabled={selectedRows.length === 0}
                  >
                    <Trash2 className="h-4 w-4" />
                    Confirm Delete
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md content-table-auto w-full">
                <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                  <TableRow className="border-b border-primary-200/50">
                    {showDeleteMode && (
                      <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[50px]">
                        <Checkbox
                          checked={selectedRows.length === placements.length}
                          onCheckedChange={handleSelectAll}
                          className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                        />
                      </TableHead>
                    )}
                    {displayedColumns.map((col) => (
                      <TableHead
                        key={col.key}
                        className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]"
                      >
                        {col.label}
                      </TableHead>
                    ))}
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[80px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={displayedColumns.length + (showDeleteMode ? 2 : 1)}
                        className="p-4 text-center text-primary-600 font-medium"
                      >
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell
                        colSpan={displayedColumns.length + (showDeleteMode ? 2 : 1)}
                        className="p-4 text-center text-red-500 font-medium"
                      >
                        {error}
                        <Button
                          onClick={() => fetchPlacements()}
                          className="ml-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
                        >
                          Retry
                        </Button>
                      </TableCell>
                    </TableRow>
                  ) : placements.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={displayedColumns.length + (showDeleteMode ? 2 : 1)}
                        className="p-4 text-center text-primary-600 font-medium"
                      >
                        No placement records available
                      </TableCell>
                    </TableRow>
                  ) : (
                    placements.map((placement) => (
                      <TableRow key={placement._id}>
                        {showDeleteMode && (
                          <TableCell className="p-4">
                            <Checkbox
                              checked={selectedRows.includes(placement._id)}
                              onCheckedChange={() => handleRowSelect(placement._id)}
                              className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                            />
                          </TableCell>
                        )}
                        {displayedColumns.map((col) => (
                          <TableCell key={col.key} className="p-4">
                            {col.key === "resume" ? (
                              <a
                                href={placement.resume}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View Resume
                              </a>
                            ) : col.key === "skills" ? (
                              placement.skills.join(", ")
                            ) : col.key === "hrContact" ? (
                              placement.hrContact || "N/A"
                            ) : col.key === "projectsDone" ? (
                              placement.projectsDone || "N/A"
                            ) : (
                              placement[col.key]
                            )}
                          </TableCell>
                        ))}
                        <TableCell className="p-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="hover:bg-primary-50/50 rounded-full p-2"
                              >
                                <MoreVertical className="h-4 w-4 text-primary-600" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleEdit(placement)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDelete(placement._id)}>
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
};

export default PlacementDetails;