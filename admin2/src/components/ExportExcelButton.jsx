import React from "react";
import { exportToExcel } from "@/utils/exportToExcel";

function ExportExcelButton({ data, fileName = "data", label = "Download Excel" }) {
  return (
    <button
      onClick={() => exportToExcel(data, fileName)}
      className="p-2 bg-green-700 text-white rounded"
    >
      {label}
    </button>
  );
}

export default ExportExcelButton;