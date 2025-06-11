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
import { MoreVertical, Trash2, Edit } from "lucide-react";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";

const FinalRecord = () => {
  const [records, setRecords] = useState([]);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isAdding, setIsAdding] = useState(false);

  // Fetch records from backend
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/finials");
        const data = await response.json();
        if (data.success) {
          setRecords(data.data);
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

  // Handle select all checkboxes
  const handleSelectAll = () => {
    if (selectedRows.length === records.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(records.map((record) => record._id));
    }
  };

  // Handle bulk deletion
  const handleBulkDelete = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/finials", {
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
        toast.success(data.message);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Error deleting records");
      console.error("Error deleting records:", error);
    }
  };

  // Handle edit (placeholder)
  const handleEdit = () => {
    alert("Edit functionality coming soon!");
  };

  // Handle delete
  const handleDelete = async (recordId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/finials/${recordId}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        setRecords(records.filter((record) => record._id !== recordId));
        toast.success(data.message);
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Error deleting record");
      console.error("Error deleting record:", error);
    }
  };

  // Handle create onboard click
  const handleCreateOnboard = () => {
    setIsAdding(true);
    alert("Create onboard functionality coming soon!");
  };

  return (
    <main className="flex-1 p-6 bg-transparent overflow-auto relative">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      {isAdding ? (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
              Create Final Record
            </CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      ) : (
        <Card className="card-hover border-primary-100/50 backdrop-blur-md">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl font-bold text-primary-900 animate-in fade-in">
                Final Record
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  onClick={handleCreateOnboard}
                  className="btn-primary flex items-center gap-2 rounded-xl transition-all duration-300 ease-in-out-quart transform hover:scale-105 backdrop-blur-sm"
                >
                  Create Onboard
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
                          checked={selectedRows.length === records.length}
                          onCheckedChange={handleSelectAll}
                          className="border-primary-300 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                        />
                      </TableHead>
                    )}
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Name
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Batch
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Course
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship Start Date
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Internship Completion
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Company
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      Skills
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      HR Round
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Tech Round
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[80px]">
                      Resume
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[100px]">
                      HR Contact
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[150px]">
                      Email ID
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center min-w-[120px]">
                      Phone Number
                    </TableHead>
                    <TableHead className="p-4 text-base font-bold text-primary-900 text-center w-[80px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={showDeleteMode ? 16 : 15}
                        className="p-4 text-center text-primary-600 font-medium"
                      >
                        No data available
                      </TableCell>
                    </TableRow>
                  ) : (
                    records.map((record) => (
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
                        <TableCell className="p-4">{record.name}</TableCell>
                        <TableCell className="p-4">{record.batchname}</TableCell>
                        <TableCell className="p-4">{record.courseName}</TableCell>
                        <TableCell className="p-4">{record.alignedInternship}</TableCell>
                        <TableCell className="p-4">{record.internshipstartdate}</TableCell>
                        <TableCell className="p-4">{record.internshipCompletionDate}</TableCell>
                        <TableCell className="p-4">{record.company}</TableCell>
                        <TableCell className="p-4">{record.skills.join(", ")}</TableCell>
                        <TableCell className="p-4">{record.hrRound}</TableCell>
                        <TableCell className="p-4">{record.techRound}</TableCell>
                        <TableCell className="p-4">{record.resume}</TableCell>
                        <TableCell className="p-4">{record.hrContact}</TableCell>
                        <TableCell className="p-4">{record.email}</TableCell>
                        <TableCell className="p-4">{record.phoneNo}</TableCell>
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
                              <DropdownMenuItem onClick={handleEdit}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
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
          </CardContent>
        </Card>
      )}
    </main>
  );
};

export default FinalRecord;