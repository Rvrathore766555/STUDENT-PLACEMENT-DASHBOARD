import React, { useState, useEffect } from "react";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { MoreVertical, Trash2, Edit } from "lucide-react";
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
  const [isCreateStatusOpen, setIsCreateStatusOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNo: "",
    callResponse: "",
    interviewCount: 0,
    companyName: "",
    customCompanyName: "",
    batch: "",
    customBatch: "",
  });
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  // State for dropdown options
  const [companyNameOptions, setCompanyNameOptions] = useState([
    "ASD Academy",
    "ASD Cyber Security",
    "Add Company",
  ]);
  const [batchOptions, setBatchOptions] = useState([
    "1-Year Diploma",
    "Add Batch",
  ]);

  // Fetch placements data from backend
  const fetchPlacements = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/placements`);
      console.log("API Response:", response);

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(`Failed to fetch placement data: ${response.status} ${response.statusText} - ${errorData.error}`);
        } else {
          const text = await response.text();
          throw new Error(`Failed to fetch placement data: ${response.status} ${response.statusText} - Non-JSON response: ${text}`);
        }
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(`Expected JSON, but received: ${text}`);
      }

      const data = await response.json();
      console.log("API Data:", data);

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

  // Fetch on component mount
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: selectedRows }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete placements");
      }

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
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete placement");
      }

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
    setEditingPlacement({ ...placement });
  };

  // Handle form input change for edit form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditingPlacement((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle skills input change (comma-separated string to array)
  const handleSkillsChange = (e) => {
    const skills = e.target.value.split(",").map((skill) => skill.trim());
    setEditingPlacement((prev) => ({
      ...prev,
      skills,
    }));
  };

  // Handle form submission to update placement
  const handleUpdatePlacement = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/placements/${editingPlacement._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingPlacement),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update placement");
      }

      toast.success(data.message || "Placement updated successfully");
      setEditingPlacement(null);
      fetchPlacements();
    } catch (err) {
      toast.error(err.message);
      console.error("Update Error:", err.message);
    }
  };

  // Handle create status click
  const handleCreateStatus = () => {
    setIsCreateStatusOpen(true);
  };

  // Handle dialog close with form reset
  const handleDialogClose = () => {
    setIsCreateStatusOpen(false);
    setFormData({
      name: "",
      email: "",
      phoneNo: "",
      callResponse: "",
      interviewCount: 0,
      companyName: "",
      customCompanyName: "",
      batch: "",
      customBatch: "",
    });
    setNameSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle name input change for autocomplete
  const handleNameInputChange = (e) => {
    const value = e.target.value;
    console.log("Name input changed:", value); // Debugging
    setFormData((prev) => ({
      ...prev,
      name: value,
      email: "",
      phoneNo: "",
    }));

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
      setFormData((prev) => ({
        ...prev,
        name: selectedName,
        email: selectedPlacement.email,
        phoneNo: selectedPlacement.phoneNo,
      }));
    }
    setShowSuggestions(false);
  };

  // Handle dialog form input change
  const handleDialogInputChange = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed - ${name}: ${value}`); // Debugging
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // Reset custom fields if the dropdown value changes
      customCompanyName: name === "companyName" && value !== "Add Company" ? "" : prev.customCompanyName,
      customBatch: name === "batch" && value !== "Add Batch" ? "" : prev.customBatch,
    }));
  };

  // Handle adding custom company name to dropdown
  const handleAddCompany = () => {
    if (!formData.customCompanyName.trim()) {
      toast.error("Company name khali nahi ho sakta!");
      return;
    }
    console.log("Adding company:", formData.customCompanyName); // Debugging
    setCompanyNameOptions((prev) => {
      if (!prev.includes(formData.customCompanyName)) {
        return [...prev.filter(opt => opt !== "Add Company"), formData.customCompanyName, "Add Company"];
      }
      return prev;
    });
    setFormData((prev) => ({
      ...prev,
      companyName: formData.customCompanyName,
      customCompanyName: "",
    }));
    toast.success("Company add ho gaya!");
  };

  // Handle adding custom batch to dropdown
  const handleAddBatch = () => {
    if (!formData.customBatch.trim()) {
      toast.error("Batch name khali nahi ho sakta!");
      return;
    }
    console.log("Adding batch:", formData.customBatch); // Debugging
    setBatchOptions((prev) => {
      if (!prev.includes(formData.customBatch)) {
        return [...prev.filter(opt => opt !== "Add Batch"), formData.customBatch, "Add Batch"];
      }
      return prev;
    });
    setFormData((prev) => ({
      ...prev,
      batch: formData.customBatch,
      customBatch: "",
    }));
    toast.success("Batch add ho gaya!");
  };

  // Handle dialog form submission with validation
  const handleDialogSubmit = async (e) => {
    e.preventDefault();
    // Validation
    if (!formData.name) {
      toast.error("Please select a name");
      return;
    }
    if (!formData.callResponse) {
      toast.error("Please select a call response");
      return;
    }
    if (!formData.companyName) {
      toast.error("Please select a company name");
      return;
    }
    if (formData.companyName === "Add Company") {
      toast.error("Please add a company name before submitting");
      return;
    }
    if (!formData.batch) {
      toast.error("Please select a batch");
      return;
    }
    if (formData.batch === "Add Batch") {
      toast.error("Please add a batch before submitting");
      return;
    }
    if (formData.interviewCount < 0) {
      toast.error("Interview count cannot be negative");
      return;
    }

    // Prepare data to send to the backend
    const placementData = {
      name: formData.name,
      email: formData.email,
      phoneNo: formData.phoneNo,
      callResponse: formData.callResponse,
      interviewCount: parseInt(formData.interviewCount),
      companyName: formData.companyName,
      batch: formData.batch,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/placements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(placementData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create placement");
      }

      toast.success(data.message || "Placement created successfully");
      handleDialogClose(); // Close dialog and reset form
      fetchPlacements(); // Refresh the placements list
    } catch (err) {
      toast.error(err.message);
      console.error("Create Placement Error:", err.message);
    }
  };

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#333',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '12px',
          },
        }}
      />
      {editingPlacement ? (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
              Edit Placement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdatePlacement} className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={editingPlacement.name}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  value={editingPlacement.email}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phoneNo">Phone Number</Label>
                <Input
                  id="phoneNo"
                  name="phoneNo"
                  value={editingPlacement.phoneNo}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="batch">Batch</Label>
                <Input
                  id="batch"
                  name="batch"
                  type="number"
                  value={editingPlacement.batch}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="startYear">Start Year</Label>
                <Input
                  id="startYear"
                  name="startYear"
                  type="number"
                  value={editingPlacement.startYear}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="endYear">End Year</Label>
                <Input
                  id="endYear"
                  name="endYear"
                  type="number"
                  value={editingPlacement.endYear}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="courseName">Course Name</Label>
                <Input
                  id="courseName"
                  name="courseName"
                  value={editingPlacement.courseName}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  name="skills"
                  value={editingPlacement.skills.join(", ")}
                  onChange={handleSkillsChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="resume">Resume URL</Label>
                <Input
                  id="resume"
                  name="resume"
                  value={editingPlacement.resume}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="hrRound">HR Round</Label>
                <Input
                  id="hrRound"
                  name="hrRound"
                  value={editingPlacement.hrRound}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="techRound">Tech Round</Label>
                <Input
                  id="techRound"
                  name="techRound"
                  value={editingPlacement.techRound}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="alignedInternship">Aligned Internship</Label>
                <Input
                  id="alignedInternship"
                  name="alignedInternship"
                  value={editingPlacement.alignedInternship}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  name="companyName"
                  value={editingPlacement.companyName}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  name="domain"
                  value={editingPlacement.domain}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="hrContact">HR Contact</Label>
                <Input
                  id="hrContact"
                  name="hrContact"
                  value={editingPlacement.hrContact || ""}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="internshipstartdate">Internship Start Date</Label>
                <Input
                  id="internshipstartdate"
                  name="internshipstartdate"
                  value={editingPlacement.internshipstartdate}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="internshipenddate">Internship End Date</Label>
                <Input
                  id="internshipenddate"
                  name="internshipenddate"
                  value={editingPlacement.internshipenddate}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="internshipCompletionDate">Internship Completion Date</Label>
                <Input
                  id="internshipCompletionDate"
                  name="internshipCompletionDate"
                  value={editingPlacement.internshipCompletionDate}
                  onChange={handleInputChange}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="performance">Performance</Label>
                <select
                  id="performance"
                  name="performance"
                  value={editingPlacement.performance}
                  onChange={handleInputChange}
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
                  name="projectsDone"
                  type="number"
                  value={editingPlacement.projectsDone}
                  onChange={handleInputChange}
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
      ) : (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                Placement Details
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  onClick={handleCreateStatus}
                  className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Create Status
                </Button>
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
                    className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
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
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Name
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[150px]">
                      Email ID
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Phone Number
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Batch
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Start Year
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      End Year
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Course
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Skills
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Resume
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      HR Round
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Tech Round
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Company
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Domain
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      HR Contact
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship Start Date
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship End Date
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship Completion
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Performance
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Projects Done
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[80px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={showDeleteMode ? 22 : 21}
                        className="p-4 text-center text-primary-600 font-medium"
                      >
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell
                        colSpan={showDeleteMode ? 22 : 21}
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
                        colSpan={showDeleteMode ? 22 : 21}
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
                        <TableCell className="p-4">{placement.name}</TableCell>
                        <TableCell className="p-4">{placement.email}</TableCell>
                        <TableCell className="p-4">{placement.phoneNo}</TableCell>
                        <TableCell className="p-4">{placement.batch}</TableCell>
                        <TableCell className="p-4">{placement.startYear}</TableCell>
                        <TableCell className="p-4">{placement.endYear}</TableCell>
                        <TableCell className="p-4">{placement.courseName}</TableCell>
                        <TableCell className="p-4">{placement.skills.join(", ")}</TableCell>
                        <TableCell className="p-4">
                          <a href={placement.resume} target="_blank" rel="noopener noreferrer">
                            View Resume
                          </a>
                        </TableCell>
                        <TableCell className="p-4">{placement.hrRound}</TableCell>
                        <TableCell className="p-4">{placement.techRound}</TableCell>
                        <TableCell className="p-4">{placement.alignedInternship}</TableCell>
                        <TableCell className="p-4">{placement.companyName}</TableCell>
                        <TableCell className="p-4">{placement.domain}</TableCell>
                        <TableCell className="p-4">{placement.hrContact || "N/A"}</TableCell>
                        <TableCell className="p-4">{placement.internshipstartdate}</TableCell>
                        <TableCell className="p-4">{placement.internshipenddate}</TableCell>
                        <TableCell className="p-4">{placement.internshipCompletionDate}</TableCell>
                        <TableCell className="p-4">{placement.performance}</TableCell>
                        <TableCell className="p-4">{placement.projectsDone || "N/A"}</TableCell>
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

      {/* Dialog for Create Status */}
      <Dialog open={isCreateStatusOpen} onOpenChange={setIsCreateStatusOpen}>
        <DialogContent className="sm:max-w-[425px]" aria-describedby="dialog-description">
          <DialogHeader>
            <DialogTitle>Placement Status Tracking</DialogTitle>
            <DialogDescription id="dialog-description">
              Fill in the details below to track the placement status of a student.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDialogSubmit} className="grid gap-4 py-4">
            <div className="grid gap-2 relative">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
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
                name="email"
                value={formData.email}
                readOnly
                className="border border-gray-300 rounded-md p-2 bg-gray-100"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phoneNo">Phone Number (Auto-filled)</Label>
              <Input
                id="phoneNo"
                name="phoneNo"
                value={formData.phoneNo}
                readOnly
                className="border border-gray-300 rounded-md p-2 bg-gray-100"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="callResponse">Status 1: Call Response</Label>
              <select
                id="callResponse"
                name="callResponse"
                value={formData.callResponse}
                onChange={handleDialogInputChange}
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
                name="interviewCount"
                type="number"
                min="0"
                value={formData.interviewCount}
                onChange={handleDialogInputChange}
                className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="companyName">Status 3: Company Name</Label>
              <select
                id="companyName"
                name="companyName"
                value={formData.companyName}
                onChange={handleDialogInputChange}
                className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Company select karo</option>
                {companyNameOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {formData.companyName === "Add Company" && (
                <div className="mt-2 flex items-end gap-2">
                  <div className="flex-1">
                    <Label htmlFor="customCompanyName">New Company Name</Label>
                    <Input
                      id="customCompanyName"
                      name="customCompanyName"
                      value={formData.customCompanyName}
                      onChange={(e) => {
                        console.log("Custom company input:", e.target.value); // Debugging
                        handleDialogInputChange(e);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCompany();
                        }
                      }}
                      className="border border-gray-300 rounded-md p-2 mt-1 focus:ring-2 focus:ring-blue-500"
                      placeholder="New company name daalo"
                      autoFocus
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={handleAddCompany}
                    disabled={!formData.customCompanyName.trim()}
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
                name="batch"
                value={formData.batch}
                onChange={handleDialogInputChange}
                className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Batch select karo</option>
                {batchOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {formData.batch === "Add Batch" && (
                <div className="mt-2 flex items-end gap-2">
                  <div className="flex-1">
                    <Label htmlFor="customBatch">New Batch</Label>
                    <Input
                      id="customBatch"
                      name="customBatch"
                      value={formData.customBatch}
                      onChange={(e) => {
                        console.log("Custom batch input:", e.target.value); // Debugging
                        handleDialogInputChange(e);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddBatch();
                        }
                      }}
                      className="border border-gray-300 rounded-md p-2 mt-1 focus:ring-2 focus:ring-blue-500"
                      placeholder="New batch name daalo"
                      autoFocus
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={handleAddBatch}
                    disabled={!formData.customBatch.trim()}
                    className="bg-green-500 hover:bg-green-600 text-white rounded-xl h-10 disabled:opacity-50"
                  >
                    Add
                  </Button>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                onClick={handleDialogClose}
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
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default PlacementDetails;