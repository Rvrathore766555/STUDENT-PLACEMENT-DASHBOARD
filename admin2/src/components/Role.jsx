import React, { useState } from "react";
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

function Role({ setSelectedView, setIsInternshipMenuOpen }) {
  const [visibleColumns, setVisibleColumns] = useState({
    description: true,
    permission: true,
    status: true,
  });
  const [isAddingRole, setIsAddingRole] = useState(false);
  const [addFormData, setAddFormData] = useState({
    email: "",
    password: "",
  });

  const alwaysVisibleColumns = ["role"];
  const optionalColumns = [
    { key: "description", label: "Description" },
    { key: "permission", label: "Permission" },
    { key: "status", label: "Status" },
  ];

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
    setIsAddingRole(true);
  };

  const handleAddCancel = () => {
    setIsAddingRole(false);
    setAddFormData({ email: "", password: "" });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAddFormData((prev) => ({ ...prev, [name]: value }));
  };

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
                <Button
                  className="btn-primary flex items-center gap-2"
                  onClick={handleAddRoleClick}
                >
                  Add Role
                </Button>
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
                  disabled={true}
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
          <div className="grid gap-6 py-4 max-w-[1200px] mx-auto">
            <h2 className="text-xl font-bold text-primary-900 mb-4">
              Add Role Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label
                  htmlFor="email"
                  className="text-right font-medium text-primary-700"
                >
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  value={addFormData.email}
                  onChange={handleInputChange}
                  className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label
                  htmlFor="password"
                  className="text-right font-medium text-primary-700"
                >
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={addFormData.password}
                  onChange={handleInputChange}
                  className="col-span-3 rounded-lg border-primary-200/50 bg-white/80 focus:ring-primary-400 focus:border-primary-400 transition-all duration-300 ease-in-out-quart backdrop-blur-sm"
                />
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
                onClick={() => {}}
                className="btn-primary"
              >
                Add Role
              </Button>
            </div>
          </div>
        ) : (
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
                <TableRow>
                  <TableCell colSpan={5 + optionalColumns.filter((col) => visibleColumns[col.key]).length} className="p-4 text-center text-primary-600 font-medium">
                    No data available
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default Role;