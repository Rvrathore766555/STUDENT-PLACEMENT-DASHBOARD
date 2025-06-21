// admin2/src/components/Role.jsx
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
import { Link } from "react-router-dom";
import axios from "axios";

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-red-600">
          <h2>Something went wrong in the Role component.</h2>
          <p>Error: {this.state.error.message}</p>
          <Button
            onClick={() => this.setState({ hasError: false })}
            className="mt-2 btn-primary"
          >
            Try Again
          </Button>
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
  const [userPermissions, setUserPermissions] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [permissionsRes, rolesRes, userRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/api/permissions`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${import.meta.env.VITE_API_URL}/api/roles`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${import.meta.env.VITE_API_URL}/api/admin/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setAllPermissions(permissionsRes.data.data || []);
        setRoles(rolesRes.data.data || []);
        setUserPermissions(userRes.data.data.role.permissions || []);
      } catch (error) {
        if (error.response?.status === 403) {
          setError("You do not have permission to view roles.");
        } else {
          setError(error.response?.data?.message || "Failed to fetch data");
        }
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchData();
    } else {
      setLoading(false);
      setError("Please log in to access this page.");
    }
  }, [token]);

  const alwaysVisibleColumns = ["role"];
  const optionalColumns = [
    { key: "permission", label: "Permission" },
    { key: "status", label: "Status" },
  ];

  const permissionCategories = {
    Role: ["Create", "Delete", "Update", "View"],
    StudentDetail: ["Create", "Delete", "Update", "View"],
    Placement: ["Create", "Delete", "Update", "View"],
    StudentOnboard: ["Create", "Delete", "Update", "View"],
    Performance: ["Create", "Delete", "Update", "View"],
    PlacementDetails: ["Create", "Delete", "Update", "View"],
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
    setIsEditingRole(role.id);
    setAddFormData({
      name: role.name,
      email: role.email,
      password: "",
      status: role.status,
      permissions: role.permissions.map(perm => ({
        category: perm.split(':')[0],
        actions: [perm.split(':')[1]],
      })),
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
    if (!token) {
      setError("No authentication token found. Please log in.");
      return;
    }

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
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/roles`, roleData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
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
      } else {
        setError(response.data.message || "Failed to create role");
      }
    } catch (error) {
      setError(error.response?.data?.message || "An error occurred while creating the role.");
    }
  };

  const handleUpdateRole = async () => {
    if (!token) {
      setError("No authentication token found. Please log in.");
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
      const response = await axios.put(`${import.meta.env.VITE_API_URL}/api/roles/${isEditingRole}`, roleData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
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
      } else {
        setError(response.data.message || "Failed to update role");
      }
    } catch (error) {
      setError(error.response?.data?.message || "An error occurred while updating the role.");
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (!token) {
      setError("No authentication token found. Please log in.");
      return;
    }

    try {
      const response = await axios.delete(`${import.meta.env.VITE_API_URL}/api/roles/${roleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success) {
        setRoles((prev) => prev.filter((role) => role.id !== roleId));
      } else {
        setError(response.data.message || "Failed to delete role");
      }
    } catch (error) {
      setError(error.response?.data?.message || "An error occurred while deleting the role.");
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

  const hasViewPermission = userPermissions.includes("Role:View");
  const hasCreatePermission = userPermissions.includes("Role:Create");
  const hasUpdatePermission = userPermissions.includes("Role:Update");
  const hasDeletePermission = userPermissions.includes("Role:Delete");

  if (!hasViewPermission) {
    return (
      <div className="p-4 text-red-600">
        You do not have permission to view this page.
      </div>
    );
  }

  return (
    <ErrorBoundary>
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
                  {hasCreatePermission && (
                    <Button
                      className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      onClick={handleAddRoleClick}
                    >
                      Add Role
                    </Button>
                  )}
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
                  {hasDeletePermission && (
                    <Button
                      className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                      onClick={() => alert("Select roles to delete (not implemented yet)")}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  )}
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
                >
                  {isEditingRole ? "Update Role" : "Add Role"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {loading ? (
                <div className="p-4 text-center text-primary-600">Loading...</div>
              ) : error ? (
                <div className="p-4 text-red-600">{error}</div>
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
                                    {hasUpdatePermission && (
                                      <DropdownMenuItem
                                        onClick={() => handleEditRoleClick(role)}
                                      >
                                        Edit
                                      </DropdownMenuItem>
                                    )}
                                    {hasDeletePermission && (
                                      <DropdownMenuItem
                                        onClick={() => handleDeleteRole(role.id)}
                                      >
                                        Delete
                                      </DropdownMenuItem>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <Pagination
                    totalItems={totalItems}
                    onPageChange={handlePageChange}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    className="mt-4"
                  />
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </ErrorBoundary>
  );
}

export default Role;