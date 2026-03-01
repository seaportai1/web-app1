import Papa from 'papaparse';

/**
 * Export CSV data with outlier flags
 * @param {Array<Object>} data - Original CSV data
 * @param {Object} outlierData - Outlier detection results
 * @param {string} filename - Original filename
 */
export function exportCSVWithOutliers(data, outlierData, filename) {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  // Create a copy of the data with outlier flags
  const exportData = data.map((row, rowIndex) => {
    const newRow = { ...row };

    // Add overall outlier flag
    let isOutlierRow = false;

    // Add per-column outlier flags
    if (outlierData && outlierData.columnResults) {
      Object.entries(outlierData.columnResults).forEach(([column, results]) => {
        const isOutlier = results.outlierIndices?.includes(rowIndex);
        newRow[`${column}_is_outlier`] = isOutlier ? 'TRUE' : 'FALSE';

        if (isOutlier) {
          isOutlierRow = true;
        }
      });
    }

    // Add overall outlier flag at the beginning
    return {
      is_outlier: isOutlierRow ? 'TRUE' : 'FALSE',
      ...newRow,
    };
  });

  // Convert to CSV
  const csv = Papa.unparse(exportData);

  // Create download link
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  // Generate filename
  const baseFilename = filename.replace('.csv', '');
  const exportFilename = `${baseFilename}_with_outliers.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', exportFilename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return exportFilename;
}
