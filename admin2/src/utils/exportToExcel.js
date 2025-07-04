import * as XLSX from "xlsx";
import { toast } from "sonner";

export const exportToExcel = (data, filename, columnConfig) => {
  try {
    // Prepare data for Excel using the provided column configuration
    const exportData = data.map((item) =>
      columnConfig.reduce((acc, col) => {
        let value = item[col.key] || "N/A";
        if (col.key === "phoneNo" && item.phoneCountryCode) {
          value = `${item.phoneCountryCode} ${item.phoneNo || "N/A"}`;
        } else if (col.key === "skills" && Array.isArray(item.skills)) {
          value = item.skills.join(", ");
        } else if (col.key === "resume" && item.resume) {
          value = `http://localhost:5000/${item.resume}`;
        }
        return { ...acc, [col.label]: value };
      }, {})
    );

    // Create a worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Auto-size columns
    const maxWidths = Object.keys(exportData[0] || {}).map((key) => ({
      wch: Math.max(
        key.length,
        ...(exportData.map((item) => String(item[key] || "").length))
      ),
    }));
    worksheet["!cols"] = maxWidths;

    // Create a workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    // Generate Excel file as a binary string
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

    // Create a Blob from the buffer
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });

    // Create a download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.xlsx`;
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