import React, { useState, useEffect, useMemo } from "react";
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
import { MoreVertical, Trash2, Eye, Book } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationRowsPerPage,
  PaginationPageLabel,
} from "@/components/ui/pagination";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const API_BASE_URL = "http://localhost:5000/api";

// Error Boundary Component
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold text-red-600">Something went wrong.</h2>
          <p className="text-gray-600 mt-2">{this.state.error?.message || "An unexpected error occurred."}</p>
          <Button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
          >
            Try Again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}

const FinalRecord = () => {
  const [records, setRecords] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [companyNameOptions, setCompanyNameOptions] = useState([
    "ASD Academy",
    "ASD Cyber Security",
    "Add Company",
  ]);
  const [batchOptions, setBatchOptions] = useState(["1-Year Diploma", "Add Batch"]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [visibleColumns, setVisibleColumns] = useState({
    course: true,
    internshipStartDate: true,
    internshipCompletion: true,
    company: true,
    skills: true,
    hrRound: true,
    techRound: true,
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
  const { register, watch } = createForm;

  // Fetch records from backend
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/finials`);
        const data = await response.json();
        if (data.success) {
          const sortedRecords = data.data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          if (sortedRecords.length > 0) {
            console.log("Sample record:", sortedRecords[0]);
          }
          setRecords(sortedRecords);
        } else {
          toast.error("Failed to fetch records");
        }
      } catch (error) {
        toast.error("Error fetching records");
        console.error("Error fetching records:", error);
      }
    };

    fetchRecords();
  }, []);

  // Pagination logic
  const totalItems = records.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const currentData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, totalItems);
    return records.slice(startIndex, endIndex);
  }, [records, currentPage, rowsPerPage, totalItems]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage !== currentPage) {
      setCurrentPage(newPage);
      setSelectedRows([]);
    }
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage) => {
    if (newRowsPerPage !== rowsPerPage) {
      setRowsPerPage(newRowsPerPage);
      setCurrentPage(1);
      setSelectedRows([]);
    }
  };

  // Toggle delete mode
  const handleToggleDeleteMode = () => {
    setShowDeleteMode((prev) => !prev);
    setSelectedRows([]);
  };

  // Handle checkbox selection for bulk delete
  const handleRowSelect = (recordId) => {
    setSelectedRows((prev) =>
      prev.includes(recordId)
        ? prev.filter((id) => id !== recordId)
        : [...prev, recordId]
    );
  };

  // Handle select all checkboxes for the current page
  const handleSelectAll = () => {
    const currentPageIds = currentData.map((record) => record._id);
    const allSelectedOnPage = currentPageIds.every((id) => selectedRows.includes(id));
    if (allSelectedOnPage) {
      setSelectedRows((prev) => prev.filter((id) => !currentPageIds.includes(id)));
    } else {
      setSelectedRows((prev) => [
        ...prev,
        ...currentPageIds.filter((id) => !prev.includes(id)),
      ]);
    }
  };

  // Handle bulk deletion
  const handleBulkDelete = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/finials`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: selectedRows }),
      });
      const data = await response.json();
      if (data.success) {
        setRecords(records.filter((record) => !selectedRows.includes(record._id)));
        setSelectedRows([]);
        setShowDeleteMode(false);
        setCurrentPage(1);
        toast.success(data.message);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Error deleting records");
      console.error("Error deleting records:", error);
    }
  };

  // Handle delete
  const handleDelete = async (recordId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/finials/${recordId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        setRecords(records.filter((record) => record._id !== recordId));
        setCurrentPage(1);
        toast.success(data.message);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Error deleting record");
      console.error("Error deleting record:", error);
    }
  };

  // Handle create onboard
  const handleCreateOnboard = () => {
    setIsAdding(true);
    alert("Create onboard functionality coming soon!");
  };

  // Handle create status click
  const handleCreateStatus = () => {
    setIsCreateFormOpen(true);
    setIsAdding(false);
    createForm.reset();
    setNameSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle name input change for autocomplete
  const handleNameInputChange = async (e) => {
    const value = e.target.value;
    createForm.setValue("name", value);
    createForm.setValue("email", "");
    createForm.setValue("phoneNo", "");
    if (value) {
      try {
        const response = await fetch(`${API_BASE_URL}/placements`);
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          const filteredSuggestions = data.data
            .filter((placement) => placement.name.toLowerCase().includes(value.toLowerCase()))
            .map((placement) => placement.name);
          setNameSuggestions(filteredSuggestions);
          setShowSuggestions(true);
        } else {
          setNameSuggestions([]);
          setShowSuggestions(false);
        }
      } catch (error) {
        console.error("Error fetching name suggestions:", error);
        setNameSuggestions([]);
        setShowSuggestions(false);
      }
    } else {
      setNameSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Handle name selection from suggestions
  const handleNameSelect = async (selectedName) => {
    try {
      const response = await fetch(`${API_BASE_URL}/placements`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        const selectedPlacement = data.data.find(
          (placement) => placement.name === selectedName
        );
        if (selectedPlacement) {
          createForm.setValue("name", selectedName);
          createForm.setValue("email", selectedPlacement.email);
          createForm.setValue("phoneNo", selectedPlacement.phoneNo);
        }
      }
      setShowSuggestions(false);
    } catch (error) {
      console.error("Error fetching placement details:", error);
      toast.error("Error fetching placement details");
    }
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
      // Refresh records
      const fetchRecords = async () => {
        try {
          const response = await fetch(`${API_BASE_URL}/finials`);
          const data = await response.json();
          if (data.success) {
            const sortedRecords = data.data.sort(
              (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
            if (sortedRecords.length > 0) {
              console.log("Sample record:", sortedRecords[0]);
            }
            setRecords(sortedRecords);
            setCurrentPage(1);
            setSelectedRows([]);
          }
        } catch (error) {
          console.error("Error fetching records:", error);
        }
      };
      await fetchRecords();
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

  // Handle select all/deselect all columns
  const handleSelectAllColumns = () => {
    const allSelected = Object.values(visibleColumns).every((value) => value);
    setVisibleColumns({
      course: !allSelected,
      internshipStartDate: !allSelected,
      internshipCompletion: !allSelected,
      company: !allSelected,
      skills: !allSelected,
      hrRound: !allSelected,
      techRound: !allSelected,
    });
  };

  // Define all columns with their display names and keys
  const allColumns = [
    { key: "name", label: "Name", mandatory: true },
    { key: "batch", label: "Batch", mandatory: true },
    { key: "course", label: "Course", mandatory: false },
    { key: "internship", label: "Internship", mandatory: true },
    { key: "internshipStartDate", label: "Internship Start Date", mandatory: false },
    { key: "internshipCompletion", label: "Internship Completion", mandatory: false },
    { key: "company", label: "Company", mandatory: false },
    { key: "skills", label: "Skills", mandatory: false },
    { key: "hrRound", label: "HR Round", mandatory: false },
    { key: "techRound", label: "Tech Round", mandatory: false },
    { key: "email", label: "Email ID", mandatory: true },
    { key: "phoneNo", label: "Phone Number", mandatory: true },
  ];

  // Filter columns for display based on visibility state
  const displayedColumns = useMemo(() => {
    return allColumns.filter(
      (col) => col.mandatory || visibleColumns[col.key]
    );
  }, [allColumns, visibleColumns]);

  // Check if all non-mandatory columns are selected
  const allColumnsSelected = Object.values(visibleColumns).every((value) => value);

  return (
    <ErrorBoundary>
      <main className="flex-1 p-4 bg-transparent overflow-auto relative">
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            className: "bg-white text-gray-800 border border-gray-200 rounded-lg shadow-md",
          }}
        />
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="space-y-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href="#"
                      onClick={() => {}}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Book className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href="#"
                      onClick={() => {}}
                      className="cursor-pointer"
                    >
                      Final Record
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {isCreateFormOpen || isAdding ? (
                      <BreadcrumbLink
                        href="#"
                        onClick={() => {
                          setIsCreateFormOpen(false);
                          setIsAdding(false);
                          createForm.reset();
                        }}
                        className="cursor-pointer"
                      >
                        Final Record
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>
                        Final Record
                      </BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {(isCreateFormOpen || isAdding) && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>
                          {isCreateFormOpen ? "Create Status" : "Create Onboard"}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
              <div className="flex justify-between items-center">
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Final Record
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateStatus}
                    className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Create Status
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-4 bg-white border border-gray-200 rounded-lg shadow-lg">
                      <div className="grid gap-2">
                        <h4 className="font-medium text-primary-900">Toggle Columns</h4>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="selectAll"
                            checked={allColumnsSelected}
                            onCheckedChange={handleSelectAllColumns}
                            className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                          />
                          <Label htmlFor="selectAll" className="text-sm text-primary-700">
                            {allColumnsSelected ? "Deselect All" : "Select All"}
                          </Label>
                        </div>
                        <hr className="my-2 border-gray-200" />
                        {allColumns
                          .filter((col) => !col.mandatory)
                          .map((col) => (
                            <div key={col.key} className="flex items-center gap-2">
                              <Checkbox
                                id={col.key}
                                checked={visibleColumns[col.key]}
                                onCheckedChange={() => handleColumnToggle(col.key)}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                              <Label htmlFor={col.key} className="text-sm text-primary-700">
                                {col.label}
                              </Label>
                            </div>
                          ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  <Button
                    onClick={handleCreateOnboard}
                    className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Create Onboard
                  </Button>
                  <Button
                    onClick={handleToggleDeleteMode}
                    className={`bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                      showDeleteMode ? "bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground" : ""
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
            </div>
          </CardHeader>
          <CardContent>
            {isCreateFormOpen && (
              <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
                <h2 className="text-xl font-bold text-primary-900 mb-4">
                  Create Placement Status
                </h2>
                <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="grid gap-4">
                  <div className="grid gap-2 relative">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      {...register("name")}
                      onChange={handleNameInputChange}
                      className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                      placeholder="Type to search names..."
                      autoComplete="off"
                    />
                    {showSuggestions && nameSuggestions.length > 0 && (
                      <ul className="absolute z-10 bg-white border border-gray-300 rounded-md mt-1 w-full max-h-40 overflow-y-auto shadow-md">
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
                      {...register("email")}
                      readOnly
                      className="border border-gray-300 rounded-md p-2 bg-gray-100"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phoneNo">Phone Number (Auto-filled)</Label>
                    <Input
                      id="phoneNo"
                      {...register("phoneNo")}
                      readOnly
                      className="border border-gray-300 rounded-md p-2 bg-gray-100"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="callResponse">Status 1: Call Response</Label>
                    <select
                      id="callResponse"
                      {...register("callResponse")}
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
                      {...register("interviewCount")}
                      className="border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="companyName">Status 3: Company Name</Label>
                    <select
                      id="companyName"
                      {...register("companyName")}
                      className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Company</option>
                      {companyNameOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {watch("companyName") === "Add Company" && (
                      <div className="mt-2 flex items-end gap-2">
                        <div className="flex-1">
                          <Label htmlFor="customCompanyName">New Company Name</Label>
                          <Input
                            id="customCompanyName"
                            {...register("customCompanyName")}
                            className="border border-gray-300 rounded-md p-2 mt-1 focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter new company name"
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
                          disabled={!watch("customCompanyName").trim()}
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
                      {...register("batch")}
                      className="border border-gray-300 rounded-md p-2 w-full focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Batch</option>
                      {batchOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {watch("batch") === "Add Batch" && (
                      <div className="mt-2 flex items-end gap-2">
                        <div className="flex-1">
                          <Label htmlFor="customBatch">New Batch</Label>
                          <Input
                            id="customBatch"
                            {...register("customBatch")}
                            className="border border-gray-300 rounded-md p-2 mt-1 focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter new batch name"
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
                          disabled={!watch("customBatch").trim()}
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
              </div>
            )}
            {isAdding && (
              <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
                <h2 className="text-xl font-bold text-primary-900 mb-4">
                  Create Final Record
                </h2>
                <p className="text-center text-primary-600 font-medium bg-white/90 p-4 rounded-lg animate-in slide-in-from-top backdrop-blur-sm">
                  Final record creation form coming soon!
                </p>
                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsAdding(false)}
                    className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            {!isCreateFormOpen && !isAdding && (
              <div className="overflow-x-auto">
                <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md content-table-auto w-full">
                  <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                    <TableRow className="border-b border-primary-200/50">
                      {showDeleteMode && (
                        <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[50px]">
                          <Checkbox
                            checked={currentData.every((record) => selectedRows.includes(record._id))}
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
                    {records.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={showDeleteMode ? displayedColumns.length + 2 : displayedColumns.length + 1}
                          className="p-4 text-center text-primary-600 font-medium"
                        >
                          No data available
                        </TableCell>
                      </TableRow>
                    ) : (
                      currentData.map((record) => (
                        <TableRow key={record._id}>
                          {showDeleteMode && (
                            <TableCell className="p-4">
                              <Checkbox
                                checked={selectedRows.includes(record._id)}
                                onCheckedChange={() => handleRowSelect(record._id)}
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableCell>
                          )}
                          {displayedColumns.map((col) => (
                            <TableCell key={col.key} className="p-4">
                              {col.key === "skills"
                                ? record[col.key]?.join(", ") || ""
                                : col.key === "batch"
                                ? record.batchname || ""
                                : col.key === "internship"
                                ? record.alignedInternship || ""
                                : col.key === "internshipStartDate"
                                ? record.internshipStartDate || record.internship_start_date || ""
                                : col.key === "internshipCompletion"
                                ? record.internshipCompletionDate || ""
                                : record[col.key] || ""}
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
                                <DropdownMenuItem onClick={() => handleDelete(record._id)}>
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
            )}
            {!isCreateFormOpen && !isAdding && (
              <Pagination
                totalItems={totalItems}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
                className="mt-6"
              />
            )}
          </CardContent>
        </Card>
      </main>
    </ErrorBoundary>
  );
};

export default FinalRecord;