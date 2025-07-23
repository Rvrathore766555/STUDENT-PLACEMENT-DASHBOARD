import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  MoreVertical,
  Book,
  Eye,
  Trash2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
import { Link, useNavigate } from "react-router-dom";
import { toast, Toaster } from "react-hot-toast";
import axios from "axios";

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
          <div className="mt-4 flex gap-2 justify-center">
            <Button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
            >
              Try Again
            </Button>
            <Button
              onClick={() => window.location.reload()}
              className="bg-gray-500 hover:bg-gray-600 text-white rounded-xl"
            >
              Reload Page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Role({ setSelectedView, setIsInternshipMenuOpen }) {
  const [visibleColumns, setVisibleColumns] = useState({
    permission: true,
    status: true,
  });
  const [isAddingRole, setIsAddingRole] = useState(false);
  const [isEditingRole, setIsEditingRole] = useState(null);
  const [addFormData, setAddFormData] = useState({
    name: "",
    email: "",
    password: "",
    status: "active",
    permissions: [],
  });
  const [openCategories, setOpenCategories] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(null);
  const [hasViewPermission, setHasViewPermission] = useState(false);
  const [hasCreatePermission, setHasCreatePermission] = useState(false);
  const [hasUpdatePermission, setHasUpdatePermission] = useState(false);
  const [hasDeletePermission, setHasDeletePermission] = useState(false);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);
  const navigate = useNavigate();

  

  const fetchUserPermissions = async (retry = false) => {
    setIsLoadingPermissions(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setPermissionError("No authentication token found. Please login.");
        setHasViewPermission(false);
        setHasCreatePermission(false);
        setHasUpdatePermission(false);
        setHasDeletePermission(false);
        return false;
      }

      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      if (!response.data.success) {
        if (response.status === 401 && !retry) {
          return await refreshTokenAndRetry(fetchUserPermissions);
        } else if (response.status === 403) {
          setPermissionError("Access denied: Insufficient permissions. Contact admin.");
          setHasViewPermission(false);
          setHasCreatePermission(false);
          setHasUpdatePermission(false);
          setHasDeletePermission(false);
          return false;
        }
        throw new Error(response.data.message || "Failed to fetch permissions");
      }

      const permissions = response.data.user?.role?.permissions || [];
      setHasViewPermission(permissions.includes("Role:View"));
      setHasCreatePermission(permissions.includes("Role:Create"));
      setHasUpdatePermission(permissions.includes("Role:Update"));
      setHasDeletePermission(permissions.includes("Role:Delete"));
      setPermissionError(null);
      console.log("Fetched permissions:", permissions);
      return true;
    } catch (error) {
      console.error("Error fetching permissions:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      setPermissionError(error.response?.data?.message || "Error fetching permissions");
      setHasViewPermission(false);
      setHasCreatePermission(false);
      setHasUpdatePermission(false);
      setHasDeletePermission(false);
      return false;
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  const refreshTokenAndRetry = async (originalRequest) => {
    try {
      const oldToken = localStorage.getItem("token");
      if (!oldToken) throw new Error("No token to refresh");
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/roles/refresh-token`,
        {},
        {
          headers: { Authorization: `Bearer ${oldToken}` },
          timeout: 10000,
        }
      );
      const newToken = response.data.data?.token;
      if (!newToken) throw new Error("Failed to refresh token");
      localStorage.setItem("token", newToken);
      console.log("Refreshed token:", newToken.substring(0, 10) + "...");
      return await originalRequest(true);
    } catch (error) {
      console.error("Token refresh failed:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      setPermissionError("Session expired. Please login again.");
      localStorage.removeItem("token");
      navigate("/login");
      return false;
    }
  };

  useEffect(() => {
    fetchUserPermissions();
  }, []);

  useEffect(() => {
    if (!hasViewPermission || isLoadingPermissions || permissionError) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const [permissionsRes, rolesRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/permissions`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/roles`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!permissionsRes.data.success || !rolesRes.data.success) {
          if (permissionsRes.status === 401 || rolesRes.status === 401) {
            const success = await refreshTokenAndRetry(fetchData);
            if (!success) return;
          } else if (permissionsRes.status === 403 || rolesRes.status === 403) {
            toast.error("Access denied: Insufficient permissions to fetch data.");
            return;
          }
          throw new Error("Failed to fetch data");
        }

        setAllPermissions(permissionsRes.data.data || []);
        setRoles(rolesRes.data.data || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch data");
        console.error("Error fetching data:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [hasViewPermission, isLoadingPermissions, permissionError]);

  const alwaysVisibleColumns = ["role"];
  const optionalColumns = [
    { key: "permission", label: "Permission" },
    { key: "status", label: "Status" },
  ];

  const permissionCategories = {
    Role: ["Create", "Delete", "Update", "View"],
    StudentDetail: ["Create", "Delete", "Update", "View"],
    StudentOnboard: ["Create", "Delete", "Update", "View"],
    Performance: ["Create", "Delete", "Update", "View"],
    PlacementDetail: ["Create", "Delete", "Update", "View"],
    FinalRecord: ["Create", "Delete", "Update", "View"],
  };

  const handleColumnToggle = (columnKey) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnKey]: !prev[columnKey],
    }));
  };

  const handleSelectAllColumns = () => {
    setVisibleColumns({
      permission: true,
      status: true,
    });
  };

  const handleAddRoleClick = () => {
    if (!hasCreatePermission) {
      toast.error("Access denied: You need Role:Create permission.");
      return;
    }
    setIsAddingRole(true);
    setAddFormData({
      name: "",
      email: "",
      password: "",
      status: "active",
      permissions: [],
    });
  };

  const handleEditRoleClick = (role) => {
    if (!hasUpdatePermission) {
      toast.error("Access denied: You need Role:Update permission.");
      return;
    }
    setIsEditingRole(role.id);
    const formattedPermissions = role.permissions.reduce((acc, perm) => {
      const [category, action] = perm.split(":");
      const existingCategory = acc.find((p) => p.category === category);
      if (existingCategory) {
        existingCategory.actions.push(action);
      } else {
        acc.push({ category, actions: [action] });
      }
      return acc;
    }, []);
    setAddFormData({
      name: role.name,
      email: role.email,
      password: "",
      status: role.status,
      permissions: formattedPermissions,
    });
  };

  const handleAddCancel = () => {
    setIsAddingRole(false);
    setIsEditingRole(null);
    setAddFormData({
      name: "",
      email: "",
      password: "",
      status: "active",
      permissions: [],
    });
    setOpenCategories({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAddFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleCategory = (category) => {
    setOpenCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleCategorySelectAll = (category) => {
    setAddFormData((prev) => {
      const existingPerm = prev.permissions.find((p) => p.category === category) || { category, actions: [] };
      const allSubPermissions = permissionCategories[category];
      const areAllSelected = allSubPermissions.every((subPerm) =>
        existingPerm.actions.includes(subPerm)
      );

      const updatedPermissions = areAllSelected
        ? prev.permissions.filter((p) => p.category !== category)
        : [
            ...prev.permissions.filter((p) => p.category !== category),
            { category, actions: [...allSubPermissions] },
          ];

      return { ...prev, permissions: updatedPermissions };
    });
  };

  const handleSubPermissionChange = (category, subPermission) => {
    setAddFormData((prev) => {
      const existingPerm = prev.permissions.find((p) => p.category === category) || { category, actions: [] };
      const updatedActions = existingPerm.actions.includes(subPermission)
        ? existingPerm.actions.filter((perm) => perm !== subPermission)
        : [...existingPerm.actions, subPermission];

      const updatedPermissions = updatedActions.length
        ? [
            ...prev.permissions.filter((p) => p.category !== category),
            { category, actions: updatedActions },
          ]
        : prev.permissions.filter((p) => p.category !== category);

      return { ...prev, permissions: updatedPermissions };
    });
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleRowsPerPageChange = (newRowsPerPage) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1);
  };

  const handleAddRole = async () => {
    if (!hasCreatePermission) {
      toast.error("Access denied: You need Role:Create permission.");
      return;
    }

    const token = localStorage.getItem("token");
    console.log("Token:", token.substring(0, 10) + "...");
    console.log("Has Create Permission:", hasCreatePermission);

    const selectedPermissionNames = addFormData.permissions.flatMap((perm) =>
      perm.actions.map((action) => `${perm.category}:${action}`)
    );

    const roleData = {
      name: addFormData.name,
      email: addFormData.email,
      password: addFormData.password,
      status: addFormData.status,
      permissions: selectedPermissionNames,
    };

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/roles`, roleData, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });

      if (!response.data.success) {
        if (response.status === 401) {
          const success = await refreshTokenAndRetry(handleAddRole);
          if (!success) return;
        } else if (response.status === 403) {
          toast.error("Access denied: Insufficient permissions to create role.");
          return;
        }
        throw new Error(response.data.message || "Failed to create role");
      }

      setRoles((prev) => [...prev, response.data.data]);
      setAddFormData({
        name: "",
        email: "",
        password: "",
        status: "active",
        permissions: [],
      });
      setIsAddingRole(false);
      setOpenCategories({});
      toast.success("Role created successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred while creating the role.");
      console.error("Error creating role:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
    }
  };

  const handleUpdateRole = async () => {
    if (!hasUpdatePermission) {
      toast.error("Access denied: You need Role:Update permission.");
      return;
    }

    const selectedPermissionNames = addFormData.permissions.flatMap((perm) =>
      perm.actions.map((action) => `${perm.category}:${action}`)
    );

    const roleData = {
      name: addFormData.name,
      email: addFormData.email,
      status: addFormData.status,
      permissions: selectedPermissionNames,
    };
    if (addFormData.password) {
      roleData.password = addFormData.password;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(`${import.meta.env.VITE_API_BASE_URL}/roles/${isEditingRole}`, roleData, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });

      if (!response.data.success) {
        if (response.status === 401) {
          const success = await refreshTokenAndRetry(handleUpdateRole);
          if (!success) return;
        } else if (response.status === 403) {
          toast.error("Access denied: Insufficient permissions to update role.");
          return;
        }
        throw new Error(response.data.message || "Failed to update role");
      }

      setRoles((prev) =>
        prev.map((role) =>
          role.id === isEditingRole ? response.data.data : role
        )
      );
      setAddFormData({
        name: "",
        email: "",
        password: "",
        status: "active",
        permissions: [],
      });
      setIsEditingRole(null);
      setOpenCategories({});
      toast.success("Role updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred while updating the role.");
      console.error("Error updating role:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (!hasDeletePermission) {
      toast.error("Access denied: You need Role:Delete permission.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/roles/${roleId}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });

      if (!response.data.success) {
        if (response.status === 401) {
          const success = await refreshTokenAndRetry(() => handleDeleteRole(roleId));
          if (!success) return;
        } else if (response.status === 403) {
          toast.error("Access denied: Insufficient permissions to delete role.");
          return;
        }
        throw new Error(response.data.message || "Failed to delete role");
      }

      setRoles((prev) => prev.filter((role) => role.id !== roleId));
      toast.success("Role deleted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred while deleting the role.");
      console.error("Error deleting role:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
    }
  };

  const formatPermissions = (permissions) => {
    if (!permissions || permissions.length === 0) return "N/A";
    return permissions.join("; ") || "N/A";
  };

  const totalItems = roles.length;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedRoles = roles.slice(startIndex, endIndex);
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));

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
          Access denied: You need Role:View permission to access this page. Contact admin.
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
    <ErrorBoundary>
      <main className="flex-1 p-2 bg-transparent overflow-auto relative">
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
                    <BreadcrumbLink asChild>
                      <Link to="/dashboard" className="flex items-center gap-2">
                        <Book className="h-4 w-4 text-primary-600" />
                        Dashboard
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {(isAddingRole || isEditingRole) ? (
                      <BreadcrumbLink
                        href="#"
                        onClick={() => {
                          setIsAddingRole(false);
                          setIsEditingRole(null);
                        }}
                        className="cursor-pointer"
                      >
                        Role Management
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>
                        Role Management
                      </BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {(isAddingRole || isEditingRole) && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>
                          {isEditingRole ? "Edit Role" : "Add Role"}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
              <div className="flex justify-between items-center">
                <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                  Role Management
                </CardTitle>
                {!(isAddingRole || isEditingRole) && (
                  <div className="flex gap-2">
                    <Button
                      className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      onClick={handleAddRoleClick}
                      disabled={!hasCreatePermission}
                    >
                      Add Role
                    </Button>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          className="btn-primary !text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 bg-white/90 border border-primary-100/50 rounded-xl shadow-xl p-4 backdrop-blur-md">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-primary-900">
                              Select Columns
                            </span>
                            <Button
                              variant="link"
                              size="sm"
                              className="text-primary-600 hover:text-primary-800"
                              onClick={handleSelectAllColumns}
                            >
                              Select All
                            </Button>
                          </div>
                          {optionalColumns.map((col) => (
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
                                className="text-primary-800"
                              >
                                {col.label}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Button
                      className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      onClick={() => alert("Select roles to delete (not implemented yet)")}
                      disabled={!hasDeletePermission}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {(isAddingRole || isEditingRole) ? (
              <div className="space-y-6 py-4 max-w-[1200px] mx-auto">
                <h2 className="text-xl font-bold text-primary-900">
                  {isEditingRole ? "Edit Role" : "Create Role"}
                </h2>
                <div className="space-y-6">
                  <div className="flex flex-col gap-4 md:flex-row md:gap-6">
                    <div className="flex-1 space-y-2">
                      <Label
                        htmlFor="name"
                        className="font-bold text-primary-700"
                      >
                        Name
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        value={addFormData.name}
                        onChange={handleInputChange}
                        className="rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label
                        htmlFor="email"
                        className="font-bold text-primary-700"
                      >
                        Email
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        value={addFormData.email}
                        onChange={handleInputChange}
                        className="rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label
                        htmlFor="password"
                        className="font-bold text-primary-700"
                      >
                        Password {isEditingRole && "(Leave blank to keep unchanged)"}
                      </Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        value={addFormData.password}
                        onChange={handleInputChange}
                        className="rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="status"
                      className="font-bold text-primary-700"
                    >
                      Status
                    </Label>
                    <RadioGroup
                      name="status"
                      value={addFormData.status}
                      onValueChange={(value) =>
                        setAddFormData((prev) => ({ ...prev, status: value }))
                      }
                      className="flex gap-4"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem
                          value="active"
                          id="status-active"
                          className="border-primary-300 data-[state=checked]:border-primary-500"
                        />
                        <Label
                          htmlFor="status-active"
                          className="text-primary-800"
                        >
                          Active
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem
                          value="inactive"
                          id="status-inactive"
                          className="border-primary-300 data-[state=checked]:border-primary-500"
                        />
                        <Label
                          htmlFor="status-inactive"
                          className="text-primary-800"
                        >
                          Inactive
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-primary-700">
                      Permissions
                    </Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.keys(permissionCategories).map((category) => {
                        const existingPerm = addFormData.permissions.find((p) => p.category === category) || { category, actions: [] };
                        return (
                          <Collapsible
                            key={category}
                            open={openCategories[category]}
                            onOpenChange={() => toggleCategory(category)}
                            className="border border-primary-200/50 rounded-lg p-2"
                          >
                            <CollapsibleTrigger className="flex items-center justify-between w-full p-2 bg-primary-50/80 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id={`select-all-${category}`}
                                  checked={
                                    permissionCategories[category].every((subPerm) =>
                                      existingPerm.actions.includes(subPerm)
                                    )
                                  }
                                  onCheckedChange={() => handleCategorySelectAll(category)}
                                  className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                />
                                <Label
                                  htmlFor={`select-all-${category}`}
                                  className="text-primary-800 font-medium"
                                >
                                  {category}
                                </Label>
                              </div>
                              {openCategories[category] ? (
                                <ChevronDown className="h-4 w-4 text-primary-600" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-primary-600" />
                              )}
                            </CollapsibleTrigger>
                            <CollapsibleContent className="p-2">
                              <div className="grid grid-cols-2 gap-2 mt-2">
                                {permissionCategories[category].map((subPermission) => (
                                  <div
                                    key={subPermission}
                                    className="flex items-center gap-2"
                                  >
                                    <Checkbox
                                      id={`${category}-${subPermission}`}
                                      checked={existingPerm.actions.includes(subPermission)}
                                      onCheckedChange={() =>
                                        handleSubPermissionChange(category, subPermission)
                                      }
                                      className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                    />
                                    <Label
                                      htmlFor={`${category}-${subPermission}`}
                                      className="text-primary-800"
                                    >
                                      {subPermission}
                                    </Label>
                                  </div>
                                ))}
                              </div>
                            </CollapsibleContent>
                          </Collapsible>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    variant="outline"
                    onClick={handleAddCancel}
                    className="bg-secondary/80 hover:bg-secondary/60 text-secondary-foreground rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={isEditingRole ? handleUpdateRole : handleAddRole}
                    className="btn-primary rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                    disabled={isEditingRole ? !hasUpdatePermission : !hasCreatePermission}
                  >
                    {isEditingRole ? "Update Role" : "Add Role"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {loading ? (
                  <div className="p-4 text-center text-primary-600">Loading...</div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md">
                        <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                          <TableRow className="border-b border-primary-200/50">
                            <TableHead className="p-4 text-base font-bold text-primary-900 text-left">
                              <Checkbox
                                disabled
                                className="border-primary-300"
                              />
                            </TableHead>
                            {alwaysVisibleColumns.map((col) => (
                              <TableHead
                                key={col}
                                className="p-4 text-base font-bold text-primary-900 text-left"
                              >
                                Role
                              </TableHead>
                            ))}
                            {optionalColumns
                              .filter((col) => visibleColumns[col.key])
                              .map((col) => (
                                <TableHead
                                  key={col.key}
                                  className="p-4 text-base font-bold text-primary-900 text-left"
                                >
                                  {col.label}
                                </TableHead>
                              ))}
                            <TableHead className="p-4 text-base font-bold text-primary-900 text-left">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedRoles.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={4 + optionalColumns.filter((col) => visibleColumns[col.key]).length}
                                className="p-4 text-left text-primary-600 font-medium"
                              >
                                No data available
                              </TableCell>
                            </TableRow>
                          ) : (
                            paginatedRoles.map((role) => (
                              <TableRow key={role.id}>
                                <TableCell className="p-4 text-left">
                                  <Checkbox
                                    disabled
                                    className="border-primary-300"
                                  />
                                </TableCell>
                                <TableCell className="p-4 text-left">
                                  {role.name || "N/A"}
                                </TableCell>
                                {visibleColumns.permission && (
                                  <TableCell className="p-4 text-left">
                                    {formatPermissions(role.permissions)}
                                  </TableCell>
                                )}
                                {visibleColumns.status && (
                                  <TableCell className="p-4 text-left">
                                    {role.status || "N/A"}
                                  </TableCell>
                                )}
                                <TableCell className="p-4 text-left">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        className="h-8 w-8 p-0"
                                      >
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem
                                        onClick={() => handleEditRoleClick(role)}
                                        disabled={!hasUpdatePermission}
                                      >
                                        Edit
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => handleDeleteRole(role.id)}
                                        disabled={!hasDeletePermission}
                                      >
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
                    <Pagination className="mt-4">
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
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                        <PaginationPrevious
                          onClick={() => handlePageChange(currentPage - 1)}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                        <PaginationNext
                          onClick={() => handlePageChange(currentPage + 1)}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                        <PaginationLast
                          onClick={() => handlePageChange(totalPages)}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationContent>
                    </Pagination>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </ErrorBoundary>
  );
}

export default Role;