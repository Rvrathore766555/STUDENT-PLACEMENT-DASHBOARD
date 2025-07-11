import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import NoDataGif from "@/assets/No data.gif";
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
import { MoreVertical, Trash2, Edit, Eye, Book, Download } from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { placementSchema } from "./PlacementValidation";
import axios from "axios";
import SearchBar from "@/components/SearchBar";
import * as XLSX from "xlsx";

const PlacementDetails = () => {
  const [placements, setPlacements] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingPlacement, setEditingPlacement] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [userPermissions, setUserPermissions] = useState([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);
  const [permissionError, setPermissionError] = useState(null);
  const [hasViewPermission, setHasViewPermission] = useState(false);
  const [hasUpdatePermission, setHasUpdatePermission] = useState(false);
  const [hasDeletePermission, setHasDeletePermission] = useState(false);
  const navigate = useNavigate();

  const initialVisibleColumns = {
    name: true,
    email: true,
    phoneNo: false,
    placementStatus: true,
    batch: false,
    startYear: false,
    endYear: false,
    courseName: false,
    skills: true,
    hrRound: false,
    techRound: false,
    alignedInternship: false,
    companyName: false,
    domain: false,
    internshipstartdate: false,
    internshipenddate: false,
    internshipCompletionDate: false,
    performance: true,
    projectsDone: false,
  };

  const [visibleColumns, setVisibleColumns] = useState(() => {
    try {
      const savedColumns = localStorage.getItem("visibleColumns");
      return savedColumns ? JSON.parse(savedColumns) : initialVisibleColumns;
    } catch (err) {
      console.error("Error loading visibleColumns from localStorage:", err);
      return initialVisibleColumns;
    }
  });

  const [countryCodes, setCountryCodes] = useState([]);
  const [phoneCountryCode, setPhoneCountryCode] = useState("+91");

  // Export table data to Excel
  const handleExportToExcel = () => {
    try {
      // Prepare data for Excel
      const exportData = filteredPlacements.map((item) => ({
        Name: item.name || "N/A",
        Email: item.email || "N/A",
        "Phone Number": item.phoneNo
          ? `${item.phoneCountryCode || "+91"}${item.phoneNo}`
          : "N/A",
        "Placement Status": item.placementStatus || "N/A",
        Batch: item.batch || "N/A",
        "Start Year": item.startYear || "N/A",
        "End Year": item.endYear || "N/A",
        Course: item.courseName || "N/A",
        Skills: Array.isArray(item.skills) ? item.skills.join(", ") : "N/A",
        "HR Round": item.hrRound || "N/A",
        "Tech Round": item.techRound || "N/A",
        Internship: item.alignedInternship || "N/A",
        Company: item.companyName || "N/A",
        Domain: item.domain || "N/A",
        "Internship Start Date": item.internshipstartdate || "N/A",
        "Internship End Date": item.internshipenddate || "N/A",
        "Internship Completion Date": item.internshipCompletionDate || "N/A",
        Performance: item.performance || "N/A",
        "Projects Done":
          item.projectsDone !== undefined ? item.projectsDone : "N/A",
      }));

      // Create a worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Create a workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "PlacementDetails");

      // Auto-size columns
      const maxWidths = Object.keys(exportData[0] || {}).map((key) => ({
        wch: Math.max(
          key.length,
          ...exportData.map((item) => String(item[key] || "").length)
        ),
      }));
      worksheet["!cols"] = maxWidths;

      // Generate Excel file as a binary string
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      // Create a Blob from the buffer
      const blob = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Placement_Details.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Excel file downloaded successfully!");
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      toast.error("Failed to download Excel file. Please try again.");
    }
  };

  // Fetch user permissions
  const fetchUserPermissions = async (retry = false) => {
    setIsLoadingPermissions(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setPermissionError(
          "No authentication token found. Please log in again."
        );
        setHasViewPermission(false);
        setHasUpdatePermission(false);
        setHasDeletePermission(false);
        navigate("/login");
        return false;
      }
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const permissions = response.data.user?.role?.permissions || [];
      console.log("Fetched permissions:", permissions); // Debug log
      setUserPermissions(permissions);
      setHasViewPermission(permissions.includes("PlacementDetail:View"));
      setHasUpdatePermission(permissions.includes("PlacementDetail:Update"));
      setHasDeletePermission(permissions.includes("PlacementDetail:Delete"));
      setPermissionError(null);
      if (!permissions.includes("PlacementDetail:View")) {
        toast.error("You do not have permission to view placement data.");
        navigate("/dashboard");
        return false;
      }
      console.log("Permission states:", {
        // Debug log
        hasViewPermission: permissions.includes("PlacementDetail:View"),
        hasUpdatePermission: permissions.includes("PlacementDetail:Update"),
        hasDeletePermission: permissions.includes("PlacementDetail:Delete"),
      });
      return true;
    } catch (error) {
      console.error("Error fetching user permissions:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      if (error.response?.status === 401 && !retry) {
        return await refreshTokenAndRetry(fetchUserPermissions);
      } else if (
        error.response?.status === 403 ||
        error.response?.status === 401
      ) {
        setPermissionError(
          error.response?.status === 403
            ? "Access denied: Insufficient permissions. Contact admin."
            : "Session expired. Please log in again."
        );
        navigate("/login");
        return false;
      } else {
        setPermissionError("Failed to fetch permissions. Please try again.");
        toast.error("Failed to fetch permissions.");
        return false;
      }
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  // Refresh token and retry
  const refreshTokenAndRetry = async (originalRequest) => {
    try {
      const oldToken = localStorage.getItem("token");
      if (!oldToken) throw new Error("No token to refresh");
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/roles/refresh-token`,
        {},
        { headers: { Authorization: `Bearer ${oldToken}` }, timeout: 10000 }
      );
      const newToken = response.data.token;
      localStorage.setItem("token", newToken);
      return await originalRequest(true);
    } catch (error) {
      console.error("Token refresh failed:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      setPermissionError("Session expired. Please log in again.");
      navigate("/login");
      return false;
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem("visibleColumns", JSON.stringify(visibleColumns));
    } catch (err) {
      console.error("Error saving visibleColumns to localStorage:", err);
      toast.error("Failed to save column preferences");
    }
  }, [visibleColumns]);

  const parseDateString = (dateString) => {
    if (
      !dateString ||
      !/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(dateString)
    )
      return null;
    const [day, month, year] = dateString.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  const handlePlacementStatusChange = async (placementId, status) => {
    if (!hasUpdatePermission) {
      toast.error("You do not have permission to update placement data.");
      return;
    }
    try {
      console.log(
        `Sending PATCH request for placementId: ${placementId}, status: ${status}`
      ); // Debug log
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/placements/${placementId}`,
        { placementStatus: status },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("PATCH response:", response.data); // Debug log
      if (response.status !== 200) {
        throw new Error(
          `Request failed with status code ${response.status}: ${
            response.data.error || "Unknown error"
          }`
        );
      }
      setPlacements((prevPlacements) =>
        prevPlacements.map((p) =>
          p._id === placementId ? { ...p, placementStatus: status } : p
        )
      );
      toast.success("Placement status updated successfully");
    } catch (err) {
      console.error("Update placement status error:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
      });
      if (err.response?.status === 401) {
        const success = await refreshTokenAndRetry(() =>
          handlePlacementStatusChange(placementId, status)
        );
        if (!success) return;
      } else if (err.response?.status === 403) {
        toast.error(
          "Access denied: Insufficient permissions to update placement data."
        );
      } else {
        toast.error(
          `Failed to update placement status: ${
            err.response?.data?.error || err.message
          }`
        );
      }
    }
  };

  useEffect(() => {
    const fetchCountryCodes = async () => {
      try {
        const response = await axios.get(
          "https://restcountries.com/v3.1/all?fields=name,idd"
        );
        const countries = response.data
          .map((country) => {
            const code =
              country.idd.root +
              (country.idd.suffixes ? country.idd.suffixes[0] : "");
            return {
              code: code || "+00",
              country: country.name.common,
              phoneLength:
                code === "+91"
                  ? 10
                  : code === "+1"
                  ? 10
                  : code === "+44"
                  ? 10
                  : code === "+61"
                  ? 9
                  : code === "+81"
                  ? 10
                  : code === "+86"
                  ? 11
                  : code === "+33"
                  ? 9
                  : code === "+49"
                  ? 10
                  : code === "+55"
                  ? 11
                  : 10,
              pattern:
                code === "+91"
                  ? /^[6-9]\d{9}$/
                  : code === "+1"
                  ? /^\d{10}$/
                  : code === "+44"
                  ? /^\d{10}$/
                  : code === "+61"
                  ? /^d{9}$/
                  : code === "+81"
                  ? /^\d{10}$/
                  : code === "+86"
                  ? /^\d{11}$/
                  : code === "+33"
                  ? /^\d{9}$/
                  : code === "+49"
                  ? /^\d{10}$/
                  : code === "+55"
                  ? /^\d{11}$/
                  : /^\d{9,11}$/,
            };
          })
          .filter((c) => c.code !== "+00")
          .sort((a, b) => a.country.localeCompare(b.country));

        const indiaIndex = countries.findIndex((c) => c.code === "+91");
        if (indiaIndex !== -1) {
          const india = countries.splice(indiaIndex, 1)[0];
          countries.unshift(india);
        }

        setCountryCodes(countries);
        setPhoneCountryCode("+91");
      } catch (error) {
        console.error("Error fetching countries:", error);
        toast.error("Failed to load country codes. Using fallback list.");
        setCountryCodes([
          {
            code: "+91",
            country: "India",
            phoneLength: 10,
            pattern: /^[6-9]\d{9}$/,
          },
          {
            code: "+1",
            country: "United States",
            phoneLength: 10,
            pattern: /^\d{10}$/,
          },
          {
            code: "+44",
            country: "United Kingdom",
            phoneLength: 10,
            pattern: /^\d{10}$/,
          },
        ]);
        setPhoneCountryCode("+91");
      }
    };
    fetchCountryCodes();
  }, []);

  const editForm = useForm({
    resolver: zodResolver(placementSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNo: "",
      phoneCountryCode: "+91",
      batch: "",
      startYear: "",
      endYear: "",
      courseName: "",
      skills: "",
      resume: "",
      hrRound: "",
      techRound: "",
      alignedInternship: "",
      companyName: "",
      domain: "",
      internshipstartdate: "",
      internshipenddate: "",
      internshipCompletionDate: "",
      performance: "",
      projectsDone: "",
      placementStatus: "Not Placed",
    },
  });

  const fetchPlacements = async () => {
    if (!hasViewPermission || isLoadingPermissions || permissionError) return;
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/placements`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status !== 200) {
        throw new Error(
          `Error: ${response.status} - ${
            response.data.message || "Failed to fetch placements"
          }`
        );
      }
      setPlacements(
        Array.isArray(response.data.data) ? response.data.data : []
      );
    } catch (err) {
      setError(err.message);
      console.error("Fetch Error:", err.message);
      if (err.response?.status === 401) {
        const success = await refreshTokenAndRetry(fetchPlacements);
        if (!success) return;
      } else if (err.response?.status === 403) {
        toast.error(
          "Access denied: Insufficient permissions to fetch placement data."
        );
      } else {
        toast.error("Failed to fetch placement data.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserPermissions();
  }, []);

  useEffect(() => {
    if (hasViewPermission && !isLoadingPermissions) {
      fetchPlacements();
    }
  }, [hasViewPermission, isLoadingPermissions]);

  useEffect(() => {
    if (editingPlacement) {
      setPhoneCountryCode(editingPlacement.phoneCountryCode || "+91");
      editForm.reset({
        name: editingPlacement.name || "",
        email: editingPlacement.email || "",
        phoneNo: editingPlacement.phoneNo || "",
        phoneCountryCode: editingPlacement.phoneCountryCode || "+91",
        batch: editingPlacement.batch?.toString() || "",
        startYear: editingPlacement.startYear?.toString() || "",
        endYear: editingPlacement.endYear?.toString() || "",
        courseName: editingPlacement.courseName || "",
        skills: editingPlacement.skills?.join(", ") || "",
        resume: editingPlacement.resume || "",
        hrRound: editingPlacement.hrRound || "",
        techRound: editingPlacement.techRound || "",
        alignedInternship: editingPlacement.alignInternship || "",
        companyName: editingPlacement.companyName || "",
        domain: editingPlacement.domain || "",
        internshipstartdate: editingPlacement.internshipstartdate || "",
        internshipenddate: editingPlacement.internshipenddate || "",
        internshipCompletionDate:
          editingPlacement.internshipCompletionDate || "",
        performance: editingPlacement.performance || "",
        projectsDone: editingPlacement.projectsDone?.toString() || "",
        placementStatus: editingPlacement.placementStatus || "Not Placed",
      });
    }
  }, [editingPlacement, editForm]);

  const filteredPlacements = useMemo(() => {
    return placements.filter((placement) => {
      const matchesSearch =
        placement.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        placement.courseName
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        (Array.isArray(placement.skills)
          ? placement.skills
              .join(", ")
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
          : false);

      const placementStartDate = parseDateString(placement.internshipstartdate);
      const placementEndDate = parseDateString(placement.internshipenddate);

      let matchesDate = true;
      if (startDate && placementStartDate) {
        matchesDate = matchesDate && placementStartDate >= startDate;
      }
      if (endDate && placementEndDate) {
        matchesDate = matchesDate && placementEndDate <= endDate;
      }

      return matchesSearch && matchesDate;
    });
  }, [placements, searchQuery, startDate, endDate]);

  const totalItems = filteredPlacements.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const currentData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, totalItems);
    return filteredPlacements.slice(startIndex, endIndex);
  }, [filteredPlacements, currentPage, rowsPerPage, totalItems]);

  const handlePageChange = (newPage) => {
    try {
      if (newPage !== currentPage && newPage >= 1 && newPage <= totalPages) {
        setCurrentPage(newPage);
        setSelectedRows([]);
      }
    } catch (err) {
      console.error("Error in handlePageChange:", err);
      toast.error("An error occurred while changing pages");
    }
  };

  const handleRowsPerPageChange = (newRowsPerPage) => {
    try {
      if (newRowsPerPage !== rowsPerPage) {
        setRowsPerPage(newRowsPerPage);
        setCurrentPage(1);
        setSelectedRows([]);
      }
    } catch (err) {
      console.error("Error in handleRowsPerPageChange:", err);
      toast.error("An error occurred while changing rows per page");
    }
  };

  const handleToggleDeleteMode = () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
      setShowDeleteMode((prev) => !prev);
      setSelectedRows([]);
    } catch (err) {
      console.error("Error in handleToggleDeleteMode:", err);
      toast.error("An error occurred while toggling delete mode");
    }
  };

  const handleRowSelect = (placementId) => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
      setSelectedRows((prevRows) =>
        prevRows.includes(placementId)
          ? prevRows.filter((id) => id !== placementId)
          : [...prevRows, placementId]
      );
    } catch (err) {
      console.error("Error in handleRowSelect:", err);
      toast.error("An error occurred while selecting rows");
    }
  };

  const handleSelectAll = () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
      const currentPageIds = currentData.map((placement) => placement._id);
      const allSelectedOnPage = currentPageIds.every((id) =>
        selectedRows.includes(id)
      );
      if (allSelectedOnPage) {
        setSelectedRows((prev) =>
          prev.filter((id) => !currentPageIds.includes(id))
        );
      } else {
        setSelectedRows((prev) => [
          ...prev,
          ...currentPageIds.filter((id) => !prev.includes(id)),
        ]);
      }
    } catch (err) {
      console.error("Error in handleSelectAll:", err);
      toast.error("An error occurred while selecting all rows");
    }
  };

  const performBulkDelete = async () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/placements`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        data: { ids: selectedRows },
      });
      if (response.status !== 200) {
        throw new Error(response.data.error || "Failed to delete placements");
      }
      toast.success(response.data.message || "Placements deleted successfully");
      setShowDeleteMode(false);
      setSelectedRows([]);
      setCurrentPage(1);
      fetchPlacements();
    } catch (err) {
      console.error("Bulk Delete Error:", err.message);
      if (err.response?.status === 401) {
        const success = await refreshTokenAndRetry(performBulkDelete);
        if (!success) return;
      } else if (err.response?.status === 403) {
        toast.error(
          "Access denied: Insufficient permissions to delete placement data."
        );
      } else {
        toast.error(err.message);
      }
    }
  };

  const handleBulkDelete = () => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
      if (selectedRows.length === 0) {
        toast.error("Please select at least one row to delete");
        return;
      }
      toast.custom(
        (t) => (
          <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 flex flex-col gap-2">
            <p className="text-gray-800 font-medium">
              Are you sure you want to delete {selectedRows.length}{" "}
              placement(s)?
            </p>
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => {
                  toast.dismiss(t.id);
                  performBulkDelete();
                }}
                className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
              >
                Confirm
              </Button>
              <Button
                onClick={() => toast.dismiss(t.id)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        ),
        { duration: Infinity }
      );
    } catch (err) {
      console.error("Error in handleBulkDelete:", err);
      toast.error("An error occurred while handling bulk delete");
    }
  };

  const performDelete = async (placementId) => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/placements/${placementId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.status !== 200) {
        throw new Error(response.data.error || "Failed to delete placement");
      }
      toast.success(response.data.message || "Placement deleted successfully");
      setCurrentPage(1);
      fetchPlacements();
    } catch (err) {
      console.error("Delete Error:", err.message);
      if (err.response?.status === 401) {
        const success = await refreshTokenAndRetry(() =>
          performDelete(placementId)
        );
        if (!success) return;
      } else if (err.response?.status === 403) {
        toast.error(
          "Access denied: Insufficient permissions to delete placement data."
        );
      } else {
        toast.error(err.message);
      }
    }
  };

  const handleDelete = (placementId) => {
    if (!hasDeletePermission) {
      toast.error("You do not have permission to delete placement data.");
      return;
    }
    try {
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
                className="bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
              >
                Confirm
              </Button>
              <Button
                onClick={() => toast.dismiss(t.id)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        ),
        { duration: Infinity }
      );
    } catch (err) {
      console.error("Error in handleDelete:", err);
      toast.error("An error occurred while handling delete");
    }
  };

  const handleEdit = (placement) => {
    if (!hasUpdatePermission) {
      toast.error("You do not have permission to update placement data.");
      return;
    }
    try {
      if (!placement) {
        console.error("handleEdit: placement is undefined");
        toast.error("Cannot edit: Placement data is missing");
        return;
      }
      setEditingPlacement(placement);
    } catch (err) {
      console.error("Error in handleEdit:", err);
      toast.error("An error occurred while preparing to edit");
    }
  };

  const handleUpdatePlacement = async (data) => {
    if (!hasUpdatePermission) {
      toast.error("You do not have permission to update placement data.");
      return;
    }
    try {
      const transformedData = {
        ...data,
        skills: data.skills.split(",").map((skill) => skill.trim()),
        batch: parseInt(data.batch, 10),
        startYear: parseInt(data.startYear, 10),
        endYear: parseInt(data.endYear, 10),
        projectsDone: parseInt(data.projectsDone, 10),
        placementStatus: data.placementStatus,
      };
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/placements/${editingPlacement._id}`,
        transformedData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.status !== 200) {
        throw new Error(response.data.error || "Failed to update placement");
      }
      toast.success(response.data.message || "Placement updated successfully");
      setEditingPlacement(null);
      setCurrentPage(1);
      fetchPlacements();
      editForm.reset();
    } catch (err) {
      console.error("Update Error:", err.message);
      if (err.response?.status === 401) {
        const success = await refreshTokenAndRetry(() =>
          handleUpdatePlacement(data)
        );
        if (!success) return;
      } else if (err.response?.status === 403) {
        toast.error(
          "Access denied: Insufficient permissions to update placement data."
        );
      } else {
        toast.error(err.message);
      }
    }
  };

  const handleColumnToggle = (column) => {
    try {
      setVisibleColumns((prev) => ({
        ...prev,
        [column]: !prev[column],
      }));
    } catch (err) {
      console.error("Error in handleColumnToggle:", err);
      toast.error("An error occurred while toggling column visibility");
    }
  };

  const handleSelectAllColumns = () => {
    try {
      setVisibleColumns({
        name: true,
        email: true,
        phoneNo: true,
        placementStatus: true,
        batch: true,
        startYear: true,
        endYear: true,
        courseName: true,
        skills: true,
        hrRound: true,
        techRound: true,
        alignedInternship: true,
        companyName: true,
        domain: true,
        internshipstartdate: true,
        internshipenddate: true,
        internshipCompletionDate: true,
        performance: true,
        projectsDone: true,
      });
    } catch (err) {
      console.error("Error in handleSelectAllColumns:", err);
      toast.error("An error occurred while selecting all columns");
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStartDate(null);
    setEndDate(null);
    setCurrentPage(1);
  };

  const allColumns = [
    { key: "name", label: "Name", mandatory: true },
    { key: "email", label: "Email ID", mandatory: true },
    { key: "phoneNo", label: "Phone Number", mandatory: false },
    { key: "placementStatus", label: "Placement Status", mandatory: true },
    { key: "batch", label: "Batch", mandatory: true },
    { key: "startYear", label: "Start Year", mandatory: false },
    { key: "endYear", label: "End Year", mandatory: false },
    { key: "courseName", label: "Course", mandatory: false },
    { key: "skills", label: "Skills", mandatory: true },
    { key: "hrRound", label: "HR Round", mandatory: false },
    { key: "techRound", label: "Tech Round", mandatory: false },
    { key: "alignedInternship", label: "Internship", mandatory: true },
    { key: "companyName", label: "Company", mandatory: false },
    { key: "domain", label: "Domain", mandatory: false },
    {
      key: "internshipstartdate",
      label: "Internship Start Date",
      mandatory: false,
    },
    {
      key: "internshipenddate",
      label: "Internship End Date",
      mandatory: false,
    },
    {
      key: "internshipCompletionDate",
      label: "Internship Completion",
      mandatory: false,
    },
    { key: "performance", label: "Performance", mandatory: true },
    { key: "projectsDone", label: "Projects Done", mandatory: false },
  ];

  const displayedColumns = allColumns.filter(
    (col) => col.mandatory || visibleColumns[col.key]
  );

  // Render loading or permission error states
  if (isLoadingPermissions) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-primary-600 font-medium">Loading permissions...</p>
      </div>
    );
  }

  if (permissionError) {
    return (
      <div className="flex justify-center items-center h-screen flex-col gap-4">
        <p className="text-red-500 font-medium">{permissionError}</p>
        <Button
          onClick={() => navigate("/login")}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
        >
          Go to Login
        </Button>
      </div>
    );
  }

  if (!hasViewPermission) {
    return (
      <div className="flex justify-center items-center h-screen flex-col gap-4">
        <p className="text-red-500 font-medium">
          Access denied: You need PlacementDetail:View permission to access this
          page. Contact admin.
        </p>
        <Button
          onClick={() => navigate("/login")}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
        >
          Go to Login
        </Button>
      </div>
    );
  }

  return (
    <main className="flex-1 p-2 bg-transparent overflow-auto relative">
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
      {editingPlacement && (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md mb-6">
          <CardHeader>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/dashboard" className="flex items-center gap-2">
                      <Book className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href="#"
                    onClick={() => setEditingPlacement(null)}
                    className="cursor-pointer"
                  >
                    Placement Details
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit Placement</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in mt-4">
              Edit Placement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={editForm.handleSubmit(handleUpdatePlacement)}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  {...editForm.register("name")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.name && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  {...editForm.register("email")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.email && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="phoneNo">Phone Number</Label>
                <div className="flex gap-3 mt-1">
                  <select
                    id="phoneCountryCode"
                    {...editForm.register("phoneCountryCode")}
                    value={phoneCountryCode}
                    onChange={(e) => {
                      setPhoneCountryCode(e.target.value);
                      editForm.setValue("phoneCountryCode", e.target.value);
                    }}
                    className="w-24 border border-primary-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {countryCodes.map(({ code, country }) => (
                      <option key={code} value={code}>
                        {code} ({country})
                      </option>
                    ))}
                  </select>
                  <Input
                    id="phoneNo"
                    {...editForm.register("phoneNo")}
                    className="flex-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                {editForm.formState.errors.phoneNo && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.phoneNo.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="batch">Batch</Label>
                <Input
                  id="batch"
                  type="number"
                  {...editForm.register("batch")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.batch && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.batch.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="startYear">Start Year</Label>
                <Input
                  id="startYear"
                  type="number"
                  {...editForm.register("startYear")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.startYear && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.startYear.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="endYear">End Year</Label>
                <Input
                  id="endYear"
                  type="number"
                  {...editForm.register("endYear")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.endYear && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.endYear.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="courseName">Course Name</Label>
                <Input
                  id="courseName"
                  {...editForm.register("courseName")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.courseName && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.courseName.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  {...editForm.register("skills")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.skills && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.skills.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="resume">Resume</Label>
                <Input
                  id="resume"
                  {...editForm.register("resume")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.resume && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.resume.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="hrRound">HR Round</Label>
                <select
                  id="hrRound"
                  {...editForm.register("hrRound")}
                  className="mt-1 block w-full border border-primary-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
                {editForm.formState.errors.hrRound && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.hrRound.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="techRound">Tech Round</Label>
                <select
                  id="techRound"
                  {...editForm.register("techRound")}
                  className="mt-1 block w-full border border-primary-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
                {editForm.formState.errors.techRound && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.techRound.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="alignedInternship">Aligned Internship</Label>
                <Input
                  id="alignedInternship"
                  {...editForm.register("alignedInternship")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.alignedInternship && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.alignedInternship.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  {...editForm.register("companyName")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.companyName && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.companyName.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  {...editForm.register("domain")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.domain && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.domain.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="internshipstartdate">
                  Internship Start Date
                </Label>
                <Input
                  id="internshipstartdate"
                  {...editForm.register("internshipstartdate")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.internshipstartdate && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.internshipstartdate.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="internshipenddate">Internship End Date</Label>
                <Input
                  id="internshipenddate"
                  {...editForm.register("internshipenddate")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.internshipenddate && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.internshipenddate.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="internshipCompletionDate">
                  Internship Completion Date
                </Label>
                <Input
                  id="internshipCompletionDate"
                  {...editForm.register("internshipCompletionDate")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.internshipCompletionDate && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.internshipCompletionDate.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="performance">Performance</Label>
                <select
                  id="performance"
                  {...editForm.register("performance")}
                  className="mt-1 block w-full border border-primary-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select</option>
                  <option value="Good">Good</option>
                  <option value="Excellent">Excellent</option>
                </select>
                {editForm.formState.errors.performance && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.performance.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="projectsDone">Projects Done</Label>
                <Input
                  id="projectsDone"
                  type="number"
                  {...editForm.register("projectsDone")}
                  className="mt-1 border-primary-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {editForm.formState.errors.projectsDone && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.projectsDone.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="placementStatus">Placement Status</Label>
                <select
                  id="placementStatus"
                  {...editForm.register("placementStatus")}
                  className="mt-1 block w-full border border-primary-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="Placed">Placed</option>
                  <option value="Not Placed">Not Placed</option>
                </select>
                {editForm.formState.errors.placementStatus && (
                  <p className="text-red-500 text-sm mt-1">
                    {editForm.formState.errors.placementStatus.message}
                  </p>
                )}
              </div>
              <div className="col-span-2 flex justify-end gap-2 mt-4">
                <Button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Save
                </Button>
                <Button
                  type="button"
                  onClick={() => setEditingPlacement(null)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      {!editingPlacement && (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/dashboard" className="flex items-center gap-2">
                      <Book className="h-4 w-4 text-primary-600" />
                      Dashboard
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Placement Details</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="flex justify-between items-center mt-4">
              <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                Placement Details
              </CardTitle>
              <div className="flex gap-2">
                {hasViewPermission && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button className="btn-primary !text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm">
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 bg-white/90 border border-primary-100/50 rounded-xl shadow-xl p-4 backdrop-blur-md">
                      <div className="grid gap-2">
                        <h3 className="text-sm font-semibold text-gray-800">
                          Toggle Columns
                        </h3>
                        <Button
                          variant="link"
                          className="text-sm text-blue-500 hover:text-blue-600 p-0 justify-start"
                          onClick={handleSelectAllColumns}
                        >
                          Select All
                        </Button>
                        {allColumns
                          .filter((col) => !col.mandatory)
                          .map((col) => (
                            <div
                              key={col.key}
                              className="flex items-center gap-2"
                            >
                              <Checkbox
                                id={col.key}
                                checked={visibleColumns[col.key]}
                                onCheckedChange={() =>
                                  handleColumnToggle(col.key)
                                }
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                              <Label
                                htmlFor={col.key}
                                className="text-sm text-gray-600"
                              >
                                {col.label}
                              </Label>
                            </div>
                          ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
                <Button
                  className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  onClick={handleExportToExcel}
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                {hasDeletePermission && (
                  <Button
                    onClick={handleToggleDeleteMode}
                    className={`flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm ${
                      showDeleteMode
                        ? "bg-gray-300 hover:bg-gray-400 text-gray-800"
                        : "bg-red-500 hover:bg-red-600 text-white"
                    }`}
                  >
                    {showDeleteMode ? "Cancel Delete" : "Delete"}
                  </Button>
                )}
                {showDeleteMode && hasDeletePermission && (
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
            <div className="flex justify-start mb-2 w-[800px]">
              <SearchBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                placeholder="Search by name, course, or skills..."
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                onReset={handleResetFilters}
              />
            </div>
            <div className="overflow-x-auto">
              <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md table-auto w-full">
                <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                  <TableRow className="border-b border-primary-200/50">
                    {showDeleteMode && hasDeletePermission && (
                      <TableHead className="p-4 text-base font-bold text-primary-900 text-left w-[50px]">
                        <Checkbox
                          checked={currentData.every((placement) =>
                            selectedRows.includes(placement._id)
                          )}
                          onCheckedChange={handleSelectAll}
                          className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                        />
                      </TableHead>
                    )}
                    {displayedColumns.map((col) => (
                      <TableHead
                        key={col.key}
                        className="p-4 text-base font-bold text-primary-900 text-left min-w-[80px]"
                      >
                        {col.label}
                      </TableHead>
                    ))}
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-left w-[80px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={
                          displayedColumns.length +
                          (showDeleteMode && hasDeletePermission ? 2 : 1)
                        }
                        className="p-4 text-left text-primary-600 font-semibold"
                      >
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell
                        colSpan={
                          displayedColumns.length +
                          (showDeleteMode && hasDeletePermission ? 2 : 1)
                        }
                        className="p-4 text-left text-red-500 font-semibold"
                      >
                        {error}
                        <Button
                          onClick={() => fetchPlacements()}
                          className="ml-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                        >
                          Retry
                        </Button>
                      </TableCell>
                    </TableRow>
                  ) : filteredPlacements.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={
                          displayedColumns.length +
                          (showDeleteMode && hasDeletePermission ? 2 : 1)
                        }
                        className="p-4 text-left text-primary-600 font-semibold"
                      >
                        <div className="flex justify-center items-center py-8">
                          <img
                            src={NoDataGif}
                            alt="No Data Available"
                            className="max-w-[300px] w-full h-auto rounded-lg"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    currentData.map((placement) => {
                      console.log("Rendering placement:", placement); // Debug log
                      console.log("Permissions for row:", {
                        hasUpdatePermission,
                        hasDeletePermission,
                      }); // Debug log
                      return (
                        <TableRow
                          key={placement._id}
                          className="border-b border-primary-200/50 hover:bg-primary-50/20 transition-colors duration-150"
                        >
                          {showDeleteMode && hasDeletePermission && (
                            <TableCell className="p-4 text-left">
                              <Checkbox
                                checked={selectedRows.includes(placement._id)}
                                onCheckedChange={() =>
                                  handleRowSelect(placement._id)
                                }
                                className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                              />
                            </TableCell>
                          )}
                          {displayedColumns.map((col) => (
                            <TableCell key={col.key} className="p-4 text-left">
                              {col.key === "placementStatus" ? (
                                hasUpdatePermission ? (
                                  <select
                                    value={
                                      placement.placementStatus || "Not Placed"
                                    }
                                    onChange={(e) =>
                                      handlePlacementStatusChange(
                                        placement._id,
                                        e.target.value
                                      )
                                    }
                                    className={`border border-primary-300 rounded-md p-1 focus:ring-blue-500 focus:border-blue-500 ${
                                      placement.placementStatus === "Placed"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    <option value="Placed">Placed</option>
                                    <option value="Not Placed">
                                      Not Placed
                                    </option>
                                  </select>
                                ) : (
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      placement.placementStatus === "Placed"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {placement.placementStatus || "Not Placed"}
                                  </span>
                                )
                              ) : col.key === "skills" ? (
                                placement.skills?.join(", ") || "N/A"
                              ) : col.key === "projectsDone" ? (
                                placement.projectsDone || "N/A"
                              ) : col.key === "performance" ? (
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    placement.performance === "Excellent"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-yellow-100 text-yellow-800"
                                  }`}
                                >
                                  {placement.performance || "N/A"}
                                </span>
                              ) : (
                                placement[col.key] || "N/A"
                              )}
                            </TableCell>
                          ))}
                          <TableCell className="p-4 text-left">
                            {placement &&
                            (hasUpdatePermission || hasDeletePermission) ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    className="hover:bg-primary-50/50 rounded-full p-2 transition-all duration-150"
                                  >
                                    <MoreVertical className="h-4 w-4 text-primary-600" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                                  {hasUpdatePermission && (
                                    <DropdownMenuItem
                                      onClick={() => handleEdit(placement)}
                                      className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md"
                                    >
                                      <Edit className="h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>
                                  )}
                                  {hasDeletePermission && (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleDelete(placement._id)
                                      }
                                      className="flex items-center gap-2 p-2 hover:bg-red-50 rounded-md"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  )}
                                  {!(
                                    hasUpdatePermission || hasDeletePermission
                                  ) && (
                                    <DropdownMenuItem className="p-2 text-gray-500">
                                      No actions available
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              <span className="text-gray-500">No actions</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            {filteredPlacements.length > 0 && (
              <Pagination className="mt-6">
                <PaginationRowsPerPage
                  value={rowsPerPage}
                  onChange={handleRowsPerPageChange}
                />
                <PaginationPageLabel
                  currentPage={currentPage}
                  totalPages={totalPages}
                />
                <PaginationContent>
                  <PaginationFirst
                    onClick={() => handlePageChange(1)}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                  <PaginationPrevious
                    onClick={() => handlePageChange(currentPage - 1)}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                  <PaginationNext
                    onClick={() => handlePageChange(currentPage + 1)}
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                  <PaginationLast
                    onClick={() => handlePageChange(totalPages)}
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer"
                    }
                  />
                </PaginationContent>
              </Pagination>
            )}
          </CardContent>
        </Card>
      )}
    </main>
  );
};

export default PlacementDetails;