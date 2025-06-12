import * as React from "react";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

// Default rows per page to avoid division by zero
const DEFAULT_ROWS_PER_PAGE = 10;

const Pagination = ({ totalItems, onPageChange, onRowsPerPageChange, className }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  // Validate totalItems: default to 0 if invalid
  const safeTotalItems = typeof totalItems === "number" && totalItems >= 0 ? totalItems : 0;

  // Calculate total pages, ensuring rowsPerPage is never 0
  const totalPages = Math.ceil(safeTotalItems / (rowsPerPage || DEFAULT_ROWS_PER_PAGE));

  // Reset to page 1 if rowsPerPage changes, and notify parent
  useEffect(() => {
    setCurrentPage(1);
    if (typeof onRowsPerPageChange === "function") {
      onRowsPerPageChange(rowsPerPage);
    }
  }, [rowsPerPage, onRowsPerPageChange]);

  // Update current page and notify parent
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      if (typeof onPageChange === "function") {
        onPageChange(newPage);
      }
    }
  };

  // Handle rows per page change with validation
  const handleRowsPerPageChange = (value) => {
    const newValue = Number(value);
    // Ensure the value is a positive number, default to DEFAULT_ROWS_PER_PAGE if invalid
    const safeValue = isNaN(newValue) || newValue <= 0 ? DEFAULT_ROWS_PER_PAGE : newValue;
    setRowsPerPage(safeValue);
  };

  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn(
        "mx-auto flex w-full justify-end items-center gap-4 py-4 text-gray-700",
        className
      )}
    >
      <PaginationRowsPerPage
        value={rowsPerPage}
        onChange={handleRowsPerPageChange}
      />
      <PaginationContent>
        <PaginationItem>
          <PaginationFirst onClick={() => handlePageChange(1)} disabled={currentPage === 1} />
        </PaginationItem>
        <PaginationItem>
          <PaginationPrevious onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} />
        </PaginationItem>
        <PaginationItem>
          <PaginationPageLabel currentPage={currentPage} totalPages={totalPages} />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLast onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages} />
        </PaginationItem>
      </PaginationContent>
    </nav>
  );
};
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-row items-center gap-1", className)}
    {...props}
  />
));
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
));
PaginationItem.displayName = "PaginationItem";

const PaginationLink = ({ className, isActive, disabled, size = "icon", ...props }) => (
  <button
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      "rounded-full h-9 w-9 transition-all duration-200 hover:bg-gray-100",
      disabled && "opacity-50 cursor-not-allowed hover:bg-transparent",
      className
    )}
    disabled={disabled}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

// First page button
const PaginationFirst = ({ className, ...props }) => (
  <PaginationLink
    aria-label="Go to first page"
    size="icon"
    className={cn("h-9 w-9", className)}
    {...props}
  >
    <ChevronsLeft className="h-4 w-4" />
  </PaginationLink>
);
PaginationFirst.displayName = "PaginationFirst";

// Previous page button
const PaginationPrevious = ({ className, ...props }) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="icon"
    className={cn("h-9 w-9", className)}
    {...props}
  >
    <ChevronLeft className="h-4 w-4" />
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

// Next page button
const PaginationNext = ({ className, ...props }) => (
  <PaginationLink
    aria-label="Go to next page"
    size="icon"
    className={cn("h-9 w-9", className)}
    {...props}
  >
    <ChevronRight className="h-4 w-4" />
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

// Last page button
const PaginationLast = ({ className, ...props }) => (
  <PaginationLink
    aria-label="Go to last page"
    size="icon"
    className={cn("h-9 w-9", className)}
    {...props}
  >
    <ChevronsRight className="h-4 w-4" />
  </PaginationLink>
);
PaginationLast.displayName = "PaginationLast";

// Rows per page dropdown component
const PaginationRowsPerPage = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    <span className="text-sm font-medium text-gray-700">Rows per page</span>
    <Select value={value.toString()} onValueChange={(val) => onChange(Number(val))}>
      <SelectTrigger className="w-20 h-9 border-gray-300 focus:ring-blue-500 focus:border-blue-500 rounded-md">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-white border-gray-200 shadow-lg rounded-md">
        {[10, 20, 30, 40, 50].map((option) => (
          <SelectItem key={option} value={option.toString()}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);
PaginationRowsPerPage.displayName = "PaginationRowsPerPage";

// Page label component
const PaginationPageLabel = ({ currentPage, totalPages }) => (
  <span className="text-sm font-medium text-gray-700 mx-2">
    Page {currentPage} of {totalPages}
  </span>
);
PaginationPageLabel.displayName = "PaginationPageLabel";

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationRowsPerPage,
  PaginationPageLabel,
};