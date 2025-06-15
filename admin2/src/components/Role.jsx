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
import { Navigate } from "react-router-dom";

function Role({ setSelectedView, setIsInternshipMenuOpen }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [visibleColumns, setVisibleColumns] = useState({
    permission: true,
    status: true,
  });
  const [isAddingRole, setIsAddingRole] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: "",
    email: "",
    password: "",
    status: "active",
    permissions: {},
  });
  const [openCategories, setOpenCategories] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [roles, setRoles] = useState([]);

  // Fetch user data from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Check if user has permission to view roles
  const canViewRoles = user?.role?.permissions?.["Role"]?.includes("View");
  const canCreateRoles = user?.role?.permissions?.["Role"]?.includes("Create");
  const canUpdateRoles = user?.role?.permissions?.["Role"]?.includes("Update");
  const canDeleteRoles = user?.role?.permissions?.["Role"]?.includes("Delete");

  // Fetch roles on component mount
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/roles", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch roles");
        }

        setRoles(result.data);
      } catch (error) {
        console.error("Error fetching roles:", error.message);
        alert(error.message);
      }
    };

    if (canViewRoles) {
      fetchRoles();
    }
  }, [canViewRoles]);

  const alwaysVisibleColumns = ["role"];
  const optionalColumns = [
    { key: "permission", label: "Permission" },
    { key: "status", label: "Status" },
  ];

  const permissionCategories = {
    Role: ["Create", "Delete", "Update", "View"], // Kept Role category
    StudentDetail: ["Create", "Delete", "Update", "View"], // Sidebar option
    Placement: ["Create", "Delete", "Update", "View"], // Sidebar option
    StudentOnboard: ["Create", "Delete", "Update", "View"], // Sidebar option
    Performance: ["Create", "Delete", "Update", "View"], // Sidebar option
    PlacementDetails: ["Create", "Delete", "Update", "View"], // Sidebar option
    FinalRecord: ["Create", "Delete", "Update", "View"], // Sidebar option
  };

  const handleColumnToggle = (columnKey) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnKey]: !prev[columnKey],
    }));
  };

  const handleSelectAllColumns = () => {
    const allSelected = optionalColumns.every((col) => visibleColumns[col.key]);
    const newVisibleColumns = {};
    optionalColumns.forEach((col) => {
      newVisibleColumns[col.key] = !allSelected;
    });
    setVisibleColumns(newVisibleColumns);
  };

  const handleAddRoleClick = () => {
    if (!canCreateRoles) {
      alert("You do not have permission to create roles");
      return;
    }
    setIsAddingRole(true);
  };

  const handleAddCancel = () => {
    setIsAddingRole(false);
    setAddFormData({ name: "", email: "", password: "", status: "active", permissions: {} });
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
      const currentCategoryPermissions = prev.permissions[category] || [];
      const allSubPermissions = permissionCategories[category];
      const areAllSelected = allSubPermissions.every((subPerm) =>
        currentCategoryPermissions.includes(subPerm)
      );

      const updatedPermissions = { ...prev.permissions };
      if (areAllSelected) {
        updatedPermissions[category] = [];
      } else {
        updatedPermissions[category] = [...allSubPermissions];
      }

      return { ...prev, permissions: updatedPermissions };
    });
  };

  const handleSubPermissionChange = (category, subPermission) => {
    setAddFormData((prev) => {
      const currentCategoryPermissions = prev.permissions[category] || [];
      const updatedCategoryPermissions = currentCategoryPermissions.includes(subPermission)
        ? currentCategoryPermissions.filter((perm) => perm !== subPermission)
        : [...currentCategoryPermissions, subPermission];

      const updatedPermissions = {
        ...prev.permissions,
        [category]: updatedCategoryPermissions,
      };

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
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/roles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(addFormData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create role");
      }

      setRoles((prev) => [...prev, result.data]);
      setAddFormData({ name: "", email: "", password: "", status: "active", permissions: {} });
      setIsAddingRole(false);
      setOpenCategories({});
    } catch (error) {
      console.error("Error creating role:", error.message);
      alert(error.message);
    }
  };

  const formatPermissions = (permissions) => {
    if (!permissions || Object.keys(permissions).length === 0) return "N/A";
    return Object.entries(permissions)
      .map(([category, perms]) => {
        if (!perms || perms.length === 0) return null;
        return `${category}: ${perms.join(", ")}`;
      })
      .filter(Boolean)
      .join("; ") || "N/A";
  };

  const totalItems = roles.length;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedRoles = roles.slice(startIndex, endIndex);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!canViewRoles) {
    return <div>You do not have permission to view this page.</div>;
  }

  return (
    <Card className="card-hover border-primary-100/50 backdrop-blur-md">
      <CardHeader>
        <div className="space-y-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="#"
                  onClick={() => setSelectedView(null)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Book className="h-4 w-4 text-primary-600" />
                  Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isAddingRole ? (
                  <BreadcrumbLink
                    href="#"
                    onClick={() => setIsAddingRole(false)}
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
              {isAddingRole && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      Add Role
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
            {!isAddingRole && (
              <div className="flex gap-2">
                {canCreateRoles ? (
                  <Button
                    className="btn-primary flex items-center gap-2"
                    onClick={handleAddRoleClick}
                  >
                    Add Role
                  </Button>
                ) : (
                  <Button
                    className="btn-primary flex items-center gap-2"
                    disabled
                    title="You do not have permission to create roles"
                  >
                    Add Role
                  </Button>
                )}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      className="bg-primary-500 hover:bg-primary-600 text-white flex items-center gap-2"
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
                          {optionalColumns.every(
                            (col) => visibleColumns[col.key]
                          )
                            ? "Deselect All"
                            : "Select All"}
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
                  className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
                  disabled={!canDeleteRoles}
                  title={canDeleteRoles ? "Delete selected roles" : "You do not have permission to delete roles"}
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
        {isAddingRole ? (
          <div className="space-y-6 py-4 max-w-[1200px] mx-auto">
            <h2 className="text-xl font-bold text-primary-900">
              Create Role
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
                    Password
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
                  {Object.keys(permissionCategories).map((category) => (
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
                                addFormData.permissions[category]?.includes(subPerm)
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
                                checked={
                                  addFormData.permissions[category]?.includes(subPermission) || false
                                }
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
                  ))}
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
                onClick={handleAddRole}
                className="btn-primary"
              >
                Add Role
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <Table className="border border-primary-100/50 rounded-xl bg-white/90 backdrop-blur-md">
                <TableHeader className="sticky top-0 bg-primary-50/80 backdrop-blur-sm">
                  <TableRow className="border-b border-primary-200/50">
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                      <Checkbox
                        disabled
                        className="border-primary-300"
                      />
                    </TableHead>
                    {alwaysVisibleColumns.map((col) => (
                      <TableHead
                        key={col}
                        className="p-4 text-base font-bold text-primary-900 text-center"
                      >
                        Role
                      </TableHead>
                    ))}
                    {optionalColumns
                      .filter((col) => visibleColumns[col.key])
                      .map((col) => (
                        <TableHead
                          key={col.key}
                          className="p-4 text-base font-bold text-primary-900 text-center"
                        >
                          {col.label}
                        </TableHead>
                      ))}
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRoles.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4 + optionalColumns.filter((col) => visibleColumns[col.key]).length}
                        className="p-4 text-center text-primary-600 font-medium"
                      >
                        No data available
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRoles.map((role, index) => (
                      <TableRow key={index}>
                        <TableCell className="p-4 text-center">
                          <Checkbox
                            disabled
                            className="border-primary-300"
                          />
                        </TableCell>
                        <TableCell className="p-4 text-center">
                          {role.name || "N/A"}
                        </TableCell>
                        {visibleColumns.permission && (
                          <TableCell className="p-4 text-center">
                            {formatPermissions(role.permissions)}
                          </TableCell>
                        )}
                        {visibleColumns.status && (
                          <TableCell className="p-4 text-center">
                            {role.status || "N/A"}
                          </TableCell>
                        )}
                        <TableCell className="p-4 text-center">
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
                                disabled={!canUpdateRoles}
                                onClick={() => alert("Edit functionality not implemented yet")}
                              >
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={!canDeleteRoles}
                                onClick={() => alert("Delete functionality not implemented yet")}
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
            <Pagination
              totalItems={totalItems}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
              className="mt-4"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default Role;