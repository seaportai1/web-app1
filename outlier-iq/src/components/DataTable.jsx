import { useState } from 'react';

const DataTable = ({ data, metadata, outlierData = null }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-text-secondary">
        No data to display
      </div>
    );
  }

  const headers = Object.keys(data[0]);
  const totalPages = Math.ceil(data.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, data.length);
  const currentData = data.slice(startIndex, endIndex);

  const isNumericColumn = (columnName) => {
    return metadata?.numericColumns?.includes(columnName) || false;
  };

  const isOutlier = (rowIndex, columnName) => {
    if (!outlierData || !outlierData[columnName]) return false;
    const actualRowIndex = startIndex + rowIndex;
    return outlierData[columnName].outlierIndices?.includes(actualRowIndex);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="bg-card-bg border border-border-default rounded-lg overflow-hidden">
      {/* Header with pagination controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b border-border-default gap-4">
        <div>
          <h2 className="text-xl font-semibold text-text-primary mb-1">
            Data Preview
          </h2>
          <p className="text-sm text-text-secondary">
            Showing {startIndex + 1} to {endIndex} of {data.length} rows
          </p>
        </div>

        {/* Page Size Selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-secondary">Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="px-3 py-1.5 bg-input-bg border border-input-border rounded-md text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-table-hover sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-accent-primary uppercase tracking-wider border-b border-border-default">
                #
              </th>
              {headers.map((header) => (
                <th
                  key={header}
                  className="px-4 py-3 text-left text-xs font-semibold text-accent-primary uppercase tracking-wider border-b border-border-default"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row, rowIndex) => (
              <tr
                key={startIndex + rowIndex}
                className="hover:bg-table-hover transition-colors border-b border-border-default/50"
              >
                <td className="px-4 py-3 text-sm text-text-secondary font-mono">
                  {startIndex + rowIndex + 1}
                </td>
                {headers.map((header) => {
                  const value = row[header];
                  const cellIsOutlier = isOutlier(rowIndex, header);

                  return (
                    <td
                      key={header}
                      className={`px-4 py-3 text-sm ${
                        isNumericColumn(header)
                          ? 'font-mono'
                          : 'font-sans'
                      } ${
                        cellIsOutlier
                          ? 'bg-table-outlier text-accent-warning font-bold'
                          : 'text-text-primary'
                      }`}
                    >
                      {value === '' || value === null ? (
                        <span className="text-text-secondary italic">—</span>
                      ) : (
                        value
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border-default">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-input-bg hover:bg-table-hover text-text-primary rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-input-border"
          >
            Previous
          </button>

          <div className="flex items-center gap-2">
            {getPageNumbers().map((page, index) =>
              page === '...' ? (
                <span key={`ellipsis-${index}`} className="px-2 text-text-secondary">
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    currentPage === page
                      ? 'bg-accent-primary text-white font-medium'
                      : 'bg-input-bg hover:bg-table-hover text-text-primary border border-input-border'
                  }`}
                >
                  {page}
                </button>
              )
            )}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-input-bg hover:bg-table-hover text-text-primary rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-input-border"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default DataTable;
