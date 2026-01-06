"use client";

import { useState, useMemo } from "react";
import { Icons } from "@/components/Icons";

interface Column<T> {
  key: keyof T;
  header: string;
  render?: (value: any, item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchKey?: keyof T; // Key to filter by when searching
  actions?: (item: T) => React.ReactNode;
}

export default function DataTable<T extends { id: string }>({
  data,
  columns,
  searchKey,
  actions,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter Data
  const filteredData = useMemo(() => {
    const safeData = Array.isArray(data) ? data : [];
    if (!searchKey || !searchTerm) return safeData;
    return safeData.filter((item) => {
      const value = item[searchKey];
      return String(value).toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [data, searchTerm, searchKey]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Export CSV
  const handleExport = () => {
    if (!filteredData.length) return;

    // Get headers
    const headers = columns.map((col) => col.header).join(",");

    // Get rows
    const rows = filteredData
      .map((item) => {
        return columns
          .map((col) => {
            const val = item[col.key];
            // Escape quotes and wrap in quotes if contains comma
            const stringVal = String(val ?? "");
            return stringVal.includes(",") ? `"${stringVal}"` : stringVal;
          })
          .join(",");
      })
      .join("\n");

    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${rows}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      style={{
        background: "var(--color-black-light)",
        borderRadius: "12px",
        border: "1px solid rgba(255,255,255,0.1)",
        overflow: "hidden",
      }}
    >
      {/* Header Controls */}
      <div
        style={{
          padding: "1.5rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: "10px" }}>
          {searchKey && (
            <div style={{ position: "relative", width: "300px" }}>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.6rem 1rem 0.6rem 2.5rem",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: "8px",
                  fontSize: "0.875rem",
                  background: "rgba(255,255,255,0.05)",
                  color: "var(--color-white)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--color-white-subtle)",
                }}
              >
                <Icons.Search size={16} />
              </div>
            </div>
          )}
          <button
            onClick={handleExport}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "0.6rem 1rem",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.05)",
              cursor: "pointer",
              fontSize: "0.875rem",
              color: "var(--color-white)",
            }}
          >
            <Icons.Download size={16} />
            Export
          </button>
        </div>
        <div
          style={{ color: "var(--color-white-muted)", fontSize: "0.875rem" }}
        >
          Showing {paginatedData.length} of {filteredData.length} records
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.875rem",
          }}
        >
          <thead>
            <tr
              style={{
                background: "rgba(255,255,255,0.02)",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  style={{
                    padding: "1rem 1.5rem",
                    textAlign: "left",
                    fontWeight: "600",
                    color: "var(--color-white-subtle)",
                    textTransform: "uppercase",
                    fontSize: "0.75rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  {col.header}
                </th>
              ))}
              {actions && (
                <th style={{ padding: "1rem 1.5rem", textAlign: "right" }}>
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((item, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                >
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      style={{
                        padding: "1rem 1.5rem",
                        color: "var(--color-white-muted)",
                      }}
                    >
                      {col.render
                        ? col.render(item[col.key], item)
                        : String(item[col.key] ?? "")}
                    </td>
                  ))}
                  {actions && (
                    <td
                      style={{
                        padding: "1rem 1.5rem",
                        textAlign: "right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {actions(item)}
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  style={{
                    padding: "3rem",
                    textAlign: "center",
                    color: "var(--color-white-subtle)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <Icons.Empty size={32} />
                    <p>No records found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            padding: "1rem 1.5rem",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
          }}
        >
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{
              padding: "6px 12px",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "6px",
              background: "transparent",
              cursor: currentPage === 1 ? "not-allowed" : "pointer",
              color: "var(--color-white)",
              opacity: currentPage === 1 ? 0.5 : 1,
            }}
          >
            Previous
          </button>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{
              padding: "6px 12px",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "6px",
              background: "transparent",
              cursor: currentPage === totalPages ? "not-allowed" : "pointer",
              color: "var(--color-white)",
              opacity: currentPage === totalPages ? 0.5 : 1,
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
